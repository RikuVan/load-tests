import { http } from "@gatling.io/http";

// Shared HTTP protocol configuration for all simulations
// This ensures consistent headers and base URL across all load tests
export const httpProtocol = http
  .baseUrl("https://dev.danceupacademy.com/api")
  .acceptHeader("application/json")
  .acceptLanguageHeader("en-US,en;q=0.5")
  .acceptEncodingHeader("gzip, deflate")
  .userAgentHeader("Gatling Load Test");
