import React from 'react';
import { Check, RotateCcw } from 'lucide-react';
import {
  CONCEPTS,
  ConceptId,
  CriterionId,
  VOTE_CRITERIA,
  VoteState,
} from '../data/conceptStudio';

interface HeadToHeadVoteProps {
  voteState: VoteState;
  onSelectCriterion: (criterion: CriterionId, choice: ConceptId) => void;
  onSelectWinner: (choice: ConceptId) => void;
  onReset: () => void;
}

export const HeadToHeadVote: React.FC<HeadToHeadVoteProps> = ({
  voteState,
  onSelectCriterion,
  onSelectWinner,
  onReset,
}) => {
  const sealScore = VOTE_CRITERIA.filter((c) => voteState.criteria[c.id] === 'seal').length;
  const monsterScore = VOTE_CRITERIA.filter((c) => voteState.criteria[c.id] === 'monster').length;
  const hasAnySelection =
    voteState.winner !== null || sealScore > 0 || monsterScore > 0;

  return (
    <section
      id="vote"
      aria-labelledby="vote-heading"
      className="neo-bento-card rounded-[28px] p-6 sm:p-8 space-y-7 scroll-mt-24"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#D6E2EE] pb-5">
        <div className="space-y-1.5">
          <div className="font-mono text-xs text-[#526478]">04. Head-to-Head Decision Dock</div>
          <h2
            id="vote-heading"
            className="text-2xl sm:text-[26px] font-extrabold tracking-[-0.025em] text-[#0F2033] text-balance"
          >
            Baby Seal vs. Friendly Little Monster
          </h2>
          <p className="text-sm text-[#526478]">
            Score both companions across four wellness criteria and lock your preferred direction
            locally.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono text-[#526478] tabular-nums shrink-0">
          <span>
            Seal <strong className="text-[#0F2033]">{sealScore}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Monster <strong className="text-[#0F2033]">{monsterScore}</strong>
          </span>
          {hasAnySelection && (
            <>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-[#526478] hover:text-[#0F2033] cursor-pointer transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* 4 Evaluation Criteria Rows */}
      <div className="divide-y divide-[#D6E2EE]/85">
        {VOTE_CRITERIA.map((criterion) => {
          const picked = voteState.criteria[criterion.id];
          return (
            <div
              key={criterion.id}
              className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#0F2033]">{criterion.label}</div>
                <div className="text-xs text-[#526478] mt-0.5">{criterion.hint}</div>
              </div>

              <div
                role="radiogroup"
                aria-label={criterion.label}
                className="neo-bento-well rounded-full p-1 inline-flex items-center gap-1 shrink-0 self-start sm:self-center"
              >
                {(['seal', 'monster'] as const).map((conceptId) => {
                  const isActive = picked === conceptId;
                  return (
                    <button
                      key={conceptId}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => onSelectCriterion(criterion.id, conceptId)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#0F2033] ${
                        isActive
                          ? conceptId === 'seal'
                            ? 'bg-[#C6E8F8] text-[#0F2033]'
                            : 'bg-[#FEE88C] text-[#0F2033]'
                          : 'text-[#526478] hover:text-[#0F2033]'
                      }`}
                    >
                      {conceptId === 'seal' ? 'Baby Seal' : 'Little Monster'}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Final Winner Head-to-Head Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        {(['seal', 'monster'] as const).map((conceptId) => {
          const profile = CONCEPTS[conceptId];
          const isWinner = voteState.winner === conceptId;

          return (
            <button
              key={conceptId}
              type="button"
              aria-pressed={isWinner}
              onClick={() => onSelectWinner(conceptId)}
              className={`rounded-[22px] p-4 sm:p-5 border text-left flex items-center gap-4 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F2033] focus-visible:outline-offset-2 ${
                isWinner
                  ? 'bg-[#F4F6F8] border-[#0F2033] shadow-[inset_2px_2px_8px_rgba(15,32,51,0.06)]'
                  : 'bg-[#F8FAFC] border-[#D6E2EE] hover:border-[#8CCBF0]'
              }`}
            >
              <img
                src={profile.heroSrc}
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-2xl object-cover border border-[#D6E2EE] bg-[#F4F6F8] shrink-0"
              />

              <div className="min-w-0 flex-1">
                <div className="font-mono text-[11px] text-[#526478]">{profile.finishLabel}</div>
                <div className="text-base font-bold text-[#0F2033] mt-0.5 truncate">
                  {profile.name}
                </div>
                <div className="mt-1 text-xs font-semibold text-[#526478]">
                  {isWinner ? 'Selected winning direction' : 'Click to vote as winner'}
                </div>
              </div>

              <span
                className={`w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 transition-colors ${
                  isWinner
                    ? 'bg-[#0F2033] text-[#F8FAFC]'
                    : 'bg-[#F4F6F8] border border-[#D6E2EE] text-[#526478]'
                }`}
                aria-hidden="true"
              >
                <Check className={`w-4 h-4 ${isWinner ? 'opacity-100' : 'opacity-35'}`} />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
