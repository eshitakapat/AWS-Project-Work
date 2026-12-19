
interface Participant {
  participantId: string;
  name: string;
  isActive?: boolean;
}

interface Assignment {
  giverId: string;
  receiverId: string;
}

interface ForbiddenPair {
  participantId1: string;
  participantId2: string;
}

export function generateSecretSanta(
  participants: Participant[],
  forbiddenPairs: ForbiddenPair[] = []
): Assignment[] | null {

  // Only active participants can participate in matching
  const activeParticipants = participants.filter(
    (participant) => participant.isActive !== false
  );

  // At least 2 active participants are required
  if (activeParticipants.length < 2) {
    return null;
  }

  const receivers = [...activeParticipants];

  // Shuffle receivers randomly
  for (let i = receivers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [receivers[i], receivers[j]] = [
      receivers[j],
      receivers[i],
    ];
  }

  const assignments: Assignment[] = [];

  function backtrack(index: number): boolean {
    if (index === activeParticipants.length) {
      return true;
    }

    const giver = activeParticipants[index];

    for (const receiver of receivers) {

      const alreadyAssigned = assignments.some(
        (assignment) =>
          assignment.receiverId === receiver.participantId
      );

      const isForbidden = forbiddenPairs.some(
        (pair) =>
          (pair.participantId1 === giver.participantId &&
            pair.participantId2 === receiver.participantId) ||
          (pair.participantId2 === giver.participantId &&
            pair.participantId1 === receiver.participantId)
      );

      if (
        giver.participantId === receiver.participantId ||
        alreadyAssigned ||
        isForbidden
      ) {
        continue;
      }

      assignments.push({
        giverId: giver.participantId,
        receiverId: receiver.participantId,
      });

      if (backtrack(index + 1)) {
        return true;
      }

      assignments.pop();
    }

    return false;
  }

  return backtrack(0) ? assignments : null;
}
