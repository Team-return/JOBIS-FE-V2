import { redirect } from "react-router-dom";
import { isLoggedIn } from "../../utils";

export const loginLoader = () => (isLoggedIn() ? redirect("/") : null);
