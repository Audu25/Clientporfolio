import type { Proof } from "@/lib/proof";

export default function RepoProof({ proof }: { proof: Proof }) {
  const name = proof.repo.replace("https://github.com/", "");
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-sm">
      <a href={proof.repo} className="link break-all" target="_blank" rel="noopener noreferrer">
        {name}
      </a>
      {proof.workflow && (
        <a href={`${proof.repo}/actions/workflows/${proof.workflow}?query=branch%3Amain`} target="_blank" rel="noopener noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element -- live SVG badge from GitHub */}
          <img src={`${proof.repo}/actions/workflows/${proof.workflow}/badge.svg?branch=main`} alt={`CI status of ${name} on GitHub`} height={20} className="h-5 w-auto" loading="lazy" />
        </a>
      )}
      <span>{proof.tests}</span>
      <span className="text-muted">
        {proof.commandLabel}: <code className="break-words text-fg">{proof.command}</code>
      </span>
    </div>
  );
}
