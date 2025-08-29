import {
  simulation,
  scenario,
  atOnceUsers,
  constantUsersPerSec,
  rampUsersPerSec,
  responseTimeInMillis,
} from "@gatling.io/core";
import { http, status } from "@gatling.io/http";
import { httpProtocol } from "./config/httpProtocol.js";

export default simulation((setup) => {
  // Scenario: Front page load - calls all endpoints that load on the front page
  // This simulates users visiting the front page which loads all front-matter sections and teachers
  const frontPageScenario = scenario("Front Page Load Test")
    .exec(
      http("Get Choreo Front Matter")
        .get("/front-matter/choreo")
        .check(status().is(200))
        .check(responseTimeInMillis().lte(800)),
    )
    .exec(
      http("Get About Front Matter")
        .get("/front-matter/about")
        .check(status().is(200))
        .check(responseTimeInMillis().lte(800)),
    )
    .exec(
      http("Get Events Front Matter")
        .get("/front-matter/events")
        .check(status().is(200))
        .check(responseTimeInMillis().lte(800)),
    )
    .exec(
      http("Get Teachers")
        .get("/api/teachers")
        .check(status().is(200))
        .check(responseTimeInMillis().lte(800)),
    );

  // Load Injection Pattern - Front Page Testing Strategy:
  //
  // Phase 1 (0 seconds):
  //   - 10 users start immediately
  //   - Initial burst to test front page responsiveness
  //
  // Phase 2 (0-30 seconds):
  //   - Ramp from 1 to 5 users per second over 30 seconds
  //   - Gradual load increase (~90 additional users)
  //   - Tests front page scaling under increasing load
  //
  // Phase 3 (30-90 seconds):
  //   - Constant 5 users per second for 60 seconds
  //   - Sustained load (300 additional users)
  //   - Tests front page stability under continuous load
  //
  // Total Impact:
  //   - ~400 virtual users over 90 seconds
  //   - ~1,600 HTTP requests (400 users × 4 endpoints each)
  //   - Endpoints tested: /front-matter/choreo, /front-matter/about, /front-matter/events, /api/teachers
  //   - Peak concurrent load: 50+ active users (depending on response times)
  setup(
    frontPageScenario.injectOpen(
      atOnceUsers(10), // Phase 1: Initial burst
      rampUsersPerSec(1).to(5).during(30), // Phase 2: Gradual ramp-up
      constantUsersPerSec(5).during(60), // Phase 3: Sustained load
    ),
  ).protocols(httpProtocol);
});
