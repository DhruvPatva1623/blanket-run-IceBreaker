import { Authenticator } from "@aws-amplify/ui-react";
import { RoleGate } from "./components/RoleGate";

export default function App() {
  return (
    <Authenticator loginMechanisms={["email"]}>
      {({ signOut, user }) => <RoleGate user={user} signOut={signOut} />}
    </Authenticator>
  );
}
