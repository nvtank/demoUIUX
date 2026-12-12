import { test } from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./fixture.mjs";
test(
  "EcoLoop through HTTP and a persistent PostgreSQL-compatible database",
  { timeout: 180000 },
  async (t) => {
    const { password, request, restart } = await fixture(t);
    async function call(expected, path, session, method, body) {
      const { status, value } = await request(path, session, method, body);
      assert.equal(
        status,
        expected,
        method + " " + path + " " + JSON.stringify(value),
      );
      return value;
    }
    const login = (role) =>
      call(200, "/auth/login", null, "POST", {
        email: role + "@ecoloop.demo",
        password,
      });
    let user,
      shipper,
      admin,
      other,
      partner,
      winner,
      loser,
      job,
      material,
      voucher,
      withdrawal,
      finalBalance,
      shop;
    await t.test(
      "authentication, role protection and demo recovery isolation",
      async () => {
        await call(401, "/me");
        await call(401, "/auth/login", null, "POST", {
          email: "user@ecoloop.demo",
          password: "incorrect",
        });
        user = await login("user");
        shipper = await login("shipper");
        admin = await login("admin");
        assert.equal((await call(200, "/me", user)).role, "user");
        await call(403, "/admin/stats", user);
        other = await call(201, "/auth/register", null, "POST", {
          name: "Hộ kiểm thử",
          phone: "0910000001",
          email: "qa@example.test",
          password,
          role: "admin",
        });
        assert.equal(other.role, "user");
        await call(403, "/auth/recovery", null, "POST", {
          email: "qa@example.test",
        });
        partner = await call(201, "/auth/register", null, "POST", {
          partner: true,
          name: "Đối tác thử",
          phone: "0910000002",
          email: "partner@example.test",
          password,
        });
        await call(403, "/availability", partner, "PATCH", { online: true });
        await call(
          201,
          "/admin/shippers/" + partner.id + "/approve",
          admin,
          "POST",
          {},
        );
        await call(200, "/availability", partner, "PATCH", { online: true });
      },
    );
    await t.test(
      "collection creation, ownership and double acceptance",
      async () => {
        const firstChallenge=(await call(200,"/challenges",user))[0];
        await call(200,"/challenges/"+firstChallenge.id+"/join",user,"POST",{});
        material = (await call(200, "/materials", user))[0];
        const body = {
          address: "24 Trần Phú, Hải Châu",
          scheduled_at: new Date(Date.now() + 86400000).toISOString(),
          items: [{ material_id: material.id, weight: 2.5 }],
        };
        await call(422, "/orders", user, "POST", { ...body, items: [] });
        await call(403, "/orders", shipper, "POST", body);
        job = await call(201, "/orders", user, "POST", body);
        assert.equal(job.status, "PENDING");
        assert.equal(
          (await call(200, "/orders", other)).some((o) => o.id === job.id),
          false,
        );
        await call(403, "/orders/" + job.id + "/cancel", other, "POST", {});
        const competing = await Promise.all(
          [shipper, partner].map((s) =>
            request("/orders/" + job.id + "/accept", s, "POST", {}),
          ),
        );
        const won = competing.findIndex((r) => r.status === 200);
        assert.notEqual(won, -1);
        assert.ok([403, 409].includes(competing[1 - won].status));
        [winner, loser] = won === 0 ? [shipper, partner] : [partner, shipper];
        await call(403, "/orders/" + job.id + "/start", loser, "POST", {});
        await call(409, "/orders/" + job.id + "/collect", winner, "POST", {});
        await call(200, "/orders/" + job.id + "/start", winner, "POST", {});
        await call(201, "/orders/" + job.id + "/messages", winner, "POST", {
          message: "Ve Ve đã đến.",
        });
        assert.equal(
          (await call(200, "/orders/" + job.id + "/messages", user)).at(-1)
            .message,
          "Ve Ve đã đến.",
        );
      },
    );
    await t.test(
      "handover and exactly-once material inventory, wallet and earnings",
      async () => {
        const before = await call(200, "/me", user);
        const invBefore = await call(200, "/admin/inventory", admin);
        const inv = (rows) =>
          Number(rows.find((i) => i.id === material.id).weight);
        await call(422, "/orders/" + job.id + "/collect", winner, "POST", {
          items: [{ material_id: material.id, weight: 4.25 }], evidence:"fake"
        });
        await call(200, "/orders/" + job.id + "/collect", winner, "POST", {
          items: [{ material_id: material.id, weight: 4.25 }],
          evidence: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
        });
        await call(
          409,
          "/admin/orders/" + job.id + "/verify",
          admin,
          "POST",
          {},
        );
        const evidence="/admin/orders/"+job.id+"/evidence";
        await call(403,evidence,user);
        assert.match((await call(200,evidence,admin)).photo,/^data:image/);
        const station = (await call(200, "/stations", winner))[0];
        await call(200, "/orders/" + job.id + "/handover", winner, "POST", {
          station_id: station.id,
        });
        await call(
          403,
          "/admin/orders/" + job.id + "/verify",
          winner,
          "POST",
          {},
        );
        const results = await Promise.all(
          [1, 2].map(() =>
            request("/admin/orders/" + job.id + "/verify", admin, "POST", {}),
          ),
        );
        assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
        assert.equal(
          (await call(200, "/orders", user)).find((o) => o.id === job.id)
            .status,
          "COMPLETED",
        );
        assert.equal(Number((await call(200,"/challenges",user))[0].progress),1);
        const reward = Math.floor(4.25 * material.rate);
        assert.equal(
          (await call(200, "/me", user)).balance - before.balance,
          reward,
        );
        assert.equal(
          (await call(200, "/wallet", user)).filter(
            (e) => e.order_id === job.id,
          ).length,
          1,
        );
        const earnings = (await call(200, "/earnings", winner)).filter(
          (e) => e.order_id === job.id,
        );
        assert.equal(earnings.length, 1);
        assert.equal(earnings[0].amount, 10000 + 2 * reward);
        assert.equal(
          inv(await call(200, "/admin/inventory", admin)) - inv(invBefore),
          4.25,
        );
      },
    );
    await t.test(
      "voucher redemption rollback on insufficient coins and duplicate requests",
      async () => {
        voucher = (await call(200, "/vouchers", user))[0];
        await call(
          409,
          "/vouchers/" + voucher.id + "/redeem",
          other,
          "POST",
          {},
        );
        const before = (await call(200, "/me", user)).balance;
        const red = await Promise.all(
          [1, 2].map(() =>
            request("/vouchers/" + voucher.id + "/redeem", user, "POST", {
              cost: 0,
            }),
          ),
        );
        assert.deepEqual(red.map((r) => r.status).sort(), [201, 409]);
        finalBalance = before - voucher.cost;
        assert.equal((await call(200, "/me", user)).balance, finalBalance);
        assert.equal(
          (await call(200, "/vouchers", user)).find((v) => v.id === voucher.id)
            .stock,
          voucher.stock - 1,
        );
      },
    );
    await t.test(
      "cart stock validation and deterministic failed, pending and successful checkout",
      async () => {
        const p = (await call(200, "/products", user))[0];
        await call(409, "/cart/" + p.id, user, "PUT", {
          quantity: p.stock + 1,
        });
        await call(200, "/cart/" + p.id, user, "PUT", { quantity: 2 });
        for (const scenario of ["failed", "pending", "success"]) {
          if (scenario === "success")
            await call(200, "/cart/" + p.id, user, "PUT", { quantity: 2 });
          shop = await call(201, "/checkout", user, "POST", {
            scenario,
            price: 0,
          });
          assert.equal(shop.status, scenario.toUpperCase());
          assert.equal(shop.total, 2 * p.price);
          assert.equal(
            (await call(200, "/cart", user)).length,
            scenario === "failed" ? 1 : 0,
          );
        }
        assert.equal(
          (await call(200, "/products", user)).find((v) => v.id === p.id).stock,
          p.stock - 4,
        );
        await call(409, "/checkout", user, "POST", { scenario: "success" });
      },
    );
    await t.test(
      "withdrawal authorization, reserved funds and one approval",
      async () => {
        await call(403, "/withdrawals", user, "POST", { amount: 100000 });
        await call(422, "/withdrawals", shipper, "POST", { amount: 4 });
        withdrawal = await call(201, "/withdrawals", shipper, "POST", {
          amount: 100000,
        });
        await call(409, "/withdrawals", shipper, "POST", { amount: 100000 });
        await call(
          403,
          "/admin/withdrawals/" + withdrawal.id + "/approve",
          shipper,
          "POST",
          {},
        );
        assert.equal(
          (
            await call(
              200,
              "/admin/withdrawals/" + withdrawal.id + "/approve",
              admin,
              "POST",
              {},
            )
          ).status,
          "APPROVED",
        );
        await call(
          409,
          "/admin/withdrawals/" + withdrawal.id + "/approve",
          admin,
          "POST",
          {},
        );
      },
    );
    await t.test(
      "database and API restart retains state and repeated seeds are idempotent",
      async () => {
        const before = await call(200, "/admin/stats", admin);
        await restart();
        const renewed = await login("user");
        assert.equal((await call(200, "/me", renewed)).balance, finalBalance);
        assert.equal(
          (await call(200, "/orders", renewed)).find((o) => o.id === job.id)
            .status,
          "COMPLETED",
        );
        assert.equal(
          (await call(200, "/redemptions", renewed)).filter(
            (v) => v.voucher_id === voucher.id,
          ).length,
          1,
        );
        assert.equal(
          (await call(200, "/shop-orders", renewed)).find(
            (o) => o.id === shop.id,
          ).total,
          shop.total,
        );
        assert.equal(
          (await call(200, "/withdrawals", shipper)).find(
            (w) => w.id === withdrawal.id,
          ).status,
          "APPROVED",
        );
        assert.deepEqual(await call(200, "/admin/stats", admin), before);
      },
    );
  },
);
