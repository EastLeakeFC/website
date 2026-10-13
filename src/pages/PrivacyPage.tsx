import { usePageTitle } from '../usePageTitle';

export function PrivacyPage() {
  usePageTitle('Privacy');
  return (
    <div className="wrap page prose">
      <h1>Privacy</h1>
      <p>
        This is a public website for East Leake FC. It does not ask you to create an account, and it has
        no registration form.
      </p>
      <h2>What this site holds</h2>
      <p>
        Nothing about you. There is no database behind these pages. Player names, parent contact details,
        medical information and payment details are not collected here and must not be added to the pages.
      </p>
      <h2>Who else you might reach</h2>
      <p>
        Facebook links leave this site. When fees are connected, the Pay fees button leaves this site for
        Team Fee Pay, which has its own privacy notice. Those organisations, not this website, handle
        anything you then submit.
      </p>
      <h2>Hosting</h2>
      <p>The pages are served by Cloudflare. That is the host, not a membership system.</p>
    </div>
  );
}
