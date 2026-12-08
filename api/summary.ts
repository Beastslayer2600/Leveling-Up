import { summaryRoute } from "../server/app.js";
import { route } from "../server/deps.js";

const handle = route(summaryRoute);
export const GET = handle;
export const POST = handle;
