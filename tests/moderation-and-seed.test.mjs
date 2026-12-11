import { test } from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./fixture.mjs";

test(
  "Admin seed v2, moderation visibility, scheduled notifications, and demo recovery",
  { timeout: 180000 },
  async (t) => {
    const { password, request, restart } = await fixture(t);

    async function call(expected, path, session, method = "GET", body) {
      const { status, value } = await request(path, session, method, body);
      assert.equal(
        status,
        expected,
        method + " " + path + " -> " + JSON.stringify(value),
      );
      return value;
    }

    const login = (email, pw = password) =>
      call(200, "/auth/login", null, "POST", { email, password: pw });

    const user = await login("user@ecoloop.demo");
    const shipper = await login("shipper@ecoloop.demo");
    const admin = await login("admin@ecoloop.demo");

    await t.test("002_admin.sql seed is applied and idempotent across restarts", async () => {
      const stationsBefore = await call(200, "/admin/stations", admin);
      const inspectionsBefore = await call(200, "/admin/inspections?limit=500", admin);
      const shippersBefore = await call(200, "/admin/shippers", admin);

      assert.ok(
        stationsBefore.length >= 5,
        "Expected 001_demo + 002_admin stations (>=5), got " + stationsBefore.length,
      );
      assert.equal(
        inspectionsBefore.length,
        140,
        "Expected 140 material_inspections from 002_admin.sql",
      );
      assert.ok(
        shippersBefore.some(
          (s) => s.email === "application@ecoloop.demo" && s.approved === false,
        ),
        "Expected unapproved demo partner application@ecoloop.demo",
      );

      // Restart runs setup.js --seed again; counts must remain identical
      await restart();
      const stationsAfter = await call(200, "/admin/stations", admin);
      const inspectionsAfter = await call(200, "/admin/inspections?limit=500", admin);
      assert.equal(stationsAfter.length, stationsBefore.length);
      assert.equal(inspectionsAfter.length, inspectionsBefore.length);
    });

    await t.test("disabled vouchers are hidden and cannot be redeemed", async () => {
      const created = await call(201, "/admin/vouchers", admin, "POST", {
        name: "Ưu đãi thử nghiệm",
        brand: "EcoTest",
        cost: 100,
        stock: 5,
        category: "Xanh",
        active: false,
      });

      const visible = await call(200, "/vouchers", user);
      assert.equal(
        visible.some((v) => v.id === created.id),
        false,
        "Inactive voucher must not appear in GET /vouchers",
      );

      await call(409, "/vouchers/" + created.id + "/redeem", user, "POST", {});
    });

    await t.test("hidden posts disappear from household feed", async () => {
      const post = await call(201, "/posts", user, "POST", {
        title: "Bài viết kiểm thử kiểm duyệt",
        body: "Nội dung sẽ bị ẩn bởi quản trị viên.",
      });

      const feedBefore = await call(200, "/posts", user);
      assert.equal(
        feedBefore.some((p) => p.id === post.id),
        true,
      );

      await call(200, "/admin/posts/" + post.id, admin, "PATCH", {
        hidden: true,
      });

      const feedAfter = await call(200, "/posts", user);
      assert.equal(
        feedAfter.some((p) => p.id === post.id),
        false,
        "Hidden post must not appear in GET /posts",
      );
    });

    await t.test("future-scheduled notifications stay hidden until due", async () => {
      const futureAt = new Date(Date.now() + 3600_000).toISOString();
      const pastAt = new Date(Date.now() - 60_000).toISOString();

      await call(201, "/admin/notifications", admin, "POST", {
        title: "Thông báo tương lai",
        body: "Chưa tới giờ gửi",
        target: "Trang chủ",
        audience: "Hộ gia đình",
        send_at: futureAt,
      });
      await call(201, "/admin/notifications", admin, "POST", {
        title: "Thông báo đã tới giờ",
        body: "Hiển thị ngay",
        target: "Trang chủ",
        audience: "Hộ gia đình",
        send_at: pastAt,
      });

      const notices = await call(200, "/notifications", user);
      assert.equal(
        notices.some((n) => n.title === "Thông báo tương lai"),
        false,
        "Future notification must not appear before send_at",
      );
      assert.equal(
        notices.some((n) => n.title === "Thông báo đã tới giờ"),
        true,
        "Due notification must appear",
      );
    });

    await t.test("demo recovery OTP resets password and locked accounts are blocked", async () => {
      const rec = await call(200, "/auth/recovery", null, "POST", {
        email: "shipper@ecoloop.demo",
      });
      assert.equal(rec.ticket.length, 64);
      assert.equal(rec.demo_code.length, 6);

      const newPassword = password + "-new";
      await call(200, "/auth/reset", null, "POST", {
        ticket: rec.ticket,
        otp: rec.demo_code,
        password: newPassword,
      });

      await call(401, "/auth/login", null, "POST", {
        email: "shipper@ecoloop.demo",
        password,
      });
      const relogged = await login("shipper@ecoloop.demo", newPassword);
      assert.equal(relogged.role, "shipper");

      // Create & lock a household user -> 401 on login and existing token
      const locked = await call(201, "/auth/register", null, "POST", {
        name: "Tài khoản khóa",
        email: "locked@example.test",
        phone: "0910000099",
        password,
      });
      await call(200, "/me", locked);
      await call(200, "/admin/users/" + locked.id, admin, "PATCH", {
        active: false,
      });
      await call(401, "/me", locked);
      await call(401, "/auth/login", null, "POST", {
        email: "locked@example.test",
        password,
      });
    });
  },
);
