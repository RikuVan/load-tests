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
  // Scenario: Calls all three courses page API endpoints
  // This simulates users browsing the courses page which loads courses, tags, and price plans
  const coursesScenario = scenario("Courses Page Test")
    .exec(
      http("Get Courses")
        .get("/api/courses")
        .check(status().is(200))
        .check(responseTimeInMillis().lte(800)),
    )
    .exec(
      http("Get Tags")
        .get("/api/tags")
        .check(status().is(200))
        .check(responseTimeInMillis().lte(800)),
    )
    .exec(
      http("Price plans")
        .get("/api/price-plans")
        .check(status().is(200))
        .check(responseTimeInMillis().lte(800)),
    );
  // Load Injection Pattern - Courses Page Testing Strategy:
  //
  // Phase 1 (0 seconds):
  //   - 5 users start immediately
  //   - Initial burst to test courses page API responsiveness
  //
  // Phase 2 (0-20 seconds):
  //   - Ramp from 1 to 4 users per second over 20 seconds
  //   - Gradual load increase (~50 additional users)
  //   - Tests courses page APIs scaling under increasing load
  //
  // Phase 3 (20-80 seconds):
  //   - Constant 4 users per second for 60 seconds
  //   - Sustained load (240 additional users)
  //   - Tests courses page APIs stability under continuous load
  //
  // Total Impact:
  //   - ~295 virtual users over 80 seconds
  //   - ~885 HTTP requests (295 users × 3 endpoints each)
  //   - Endpoints tested: /api/courses, /api/tags, /api/price-plans
  //   - Peak concurrent load: 20+ active users (depending on response times)
  setup(
    coursesScenario.injectOpen(
      atOnceUsers(5), // Phase 1: Initial burst
      rampUsersPerSec(1).to(4).during(20), // Phase 2: Gradual ramp-up
      constantUsersPerSec(4).during(60), // Phase 3: Sustained load
    ),
  ).protocols(httpProtocol);
});
