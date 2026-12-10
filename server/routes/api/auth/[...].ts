// Nitro route: mounts Better Auth's fetch handler at /api/auth/*.
// `fromWebHandler` adapts auth.handler(request) -> Response into h3.
import { fromWebHandler } from "h3";
import { auth } from "../../../../src/lib/auth/server";

export default fromWebHandler((request: Request) => auth.handler(request));
