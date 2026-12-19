// Shown while no account service is connected, so nobody believes their details were saved.
export default function AuthNotice() {
  return (
    <div className="notice" role="note">
      <strong>Accounts are not open yet.</strong>
      <span>Sign-in and registration will switch on once the account service is connected. Until then nothing you enter here is sent or saved.</span>
    </div>
  );
}
