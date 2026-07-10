import { useWorkspace } from "@/features/workspace/workspace-context";

export function useChallenges() {
  const {
    challenges,
    createChallenge,
    updateChallenge,
    setChallengeStatus,
    deleteChallenge,
    findChallengesByProject,
  } = useWorkspace();

  return {
    challenges,
    createChallenge,
    updateChallenge,
    setChallengeStatus,
    deleteChallenge,
    findChallengesByProject,
  };
}
