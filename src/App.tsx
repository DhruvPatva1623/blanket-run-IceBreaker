import { Authenticator } from "@aws-amplify/ui-react";
import { RoleGate } from "./components/RoleGate";
import { DemoApp } from "./demo/DemoApp";

export default function App() {
  if (__DEMO_MODE__) return <DemoApp />;

  return (
    <Authenticator loginMechanisms={["email"]}>
      {({ signOut, user }) => <RoleGate user={user} signOut={signOut} />}
    </Authenticator>
  );
}
