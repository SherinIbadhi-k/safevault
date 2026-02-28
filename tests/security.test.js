const request = require("supertest");
const app = require("../server");

describe("Security Tests", () => {

  test("Reject invalid input", async () => {
    const res = await request(app)
      .post("/register")
      .send({ username: "ab", password: "123" });

    expect(res.statusCode).toBe(400);
  });

  test("Prevent SQL Injection", async () => {
    const res = await request(app)
      .post("/login")
      .send({ username: "' OR 1=1 --", password: "hack" });

    expect(res.statusCode).toBe(400);
  });

});