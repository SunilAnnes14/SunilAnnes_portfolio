import type { Metadata } from "next";
import Link from "next/link";
import GameRoot from "@/components/game/GameRoot";
import { profile } from "@/content/portfolio";

export const metadata: Metadata = {
  title: `The Interview · ${profile.name}`,
  description:
    "A portfolio you have to survive: a turn-based game of nerve against the Recruiter. Read the odds on a shotgun loaded with live and blank shells, use seven items, and outlast it to unlock the dossier. Quick mode is one round, Full mode is three.",
  // A hidden page: reachable from the portfolio's command menu, kept out of search results.
  robots: { index: false, follow: false },
};

export default function InterviewPage() {
  return (
    <>
      <GameRoot />
      <div className="sr-only">
        <h1>The Interview, a game by {profile.name}</h1>
        <Link href="/">Back to the portfolio</Link>
      </div>
    </>
  );
}
