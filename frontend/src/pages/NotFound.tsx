import { Link } from "react-router-dom";
import { EmptyState } from "../components/States";

export const NotFound = () => (
  <EmptyState title="Page not found" text="This page does not exist." action={<Link to="/" className="btn-primary">Back to dashboard</Link>} />
);
