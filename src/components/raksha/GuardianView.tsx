import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  clearAlerts,
  emit,
  loadAlerts,
  subscribe,
  type CallStatus,
  type RakshaAlert,
} from "@/lib/raksha/alert-sync";
import { DEFAULT_PEOPLE, loadPeople, savePeople, type Person } from "@/lib/raksha/people";

import { AlertsFeed } from "./AlertsFeed";
import { Bi } from "./Bi";
import { PersonCard } from "./PersonCard";

/** Screen 2: the son's or daughter's phone. */
export function GuardianView() {
  const navigate = useNavigate();
  const [people, setPeople] = useState<Person[]>(DEFAULT_PEOPLE);
  const [alerts, setAlerts] = useState<RakshaAlert[]>([]);
  const [freshId, setFreshId] = useState<string | null>(null);
  const [statuses, setStatuses] = useState<Record<string, CallStatus["state"]>>({});

  useEffect(() => {
    setPeople(loadPeople());
    setAlerts(loadAlerts());
    return subscribe((event) => {
      if (event.type === "alert") {
        const a = event.alert;
        setAlerts((prev) => [a, ...prev.filter((x) => x.id !== a.id)]);
        setFreshId(a.id);
        if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
          navigator.vibrate([300, 100, 300]);
        }
        toast.error(`${a.personName}: ${a.scamLabel}`, { description: a.summary[0] });
      }
      if (event.type === "alerts-cleared") setAlerts([]);
      if (event.type === "people-updated") setPeople(loadPeople());
      if (event.type === "call-status") {
        const { personId, state } = event.status;
        setStatuses((prev) => ({ ...prev, [personId]: state }));
      }
    });
  }, []);

  const updatePerson = (next: Person) => {
    const list = people.map((p) => (p.id === next.id ? next : p));
    setPeople(list);
    savePeople(list);
  };

  const sendPractice = (person: Person) => {
    emit({ type: "practice-request", personId: person.id, at: Date.now() });
    toast.success(`Practice call sent to ${person.name}'s phone`, {
      description: "If the Parent view is open in another tab, it is ringing now.",
      action: {
        label: "Play here",
        onClick: () => void navigate({ to: "/", search: { practice: person.id } }),
      },
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pb-10 pt-5">
      <div>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">
          <Bi
            hi="जिनकी मैं रक्षा करता/करती हूँ"
            en="People I protect"
            className="leading-normal"
            enClassName="font-sans text-lg"
          />
        </h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {people.map((p) => (
          <PersonCard
            key={p.id}
            person={p}
            status={statuses[p.id] ?? "idle"}
            onChange={updatePerson}
            onPractice={() => sendPractice(p)}
          />
        ))}
      </div>

      <AlertsFeed
        alerts={alerts}
        freshId={freshId}
        onClear={() => {
          clearAlerts();
          setAlerts([]);
        }}
      />

      <p className="text-center text-sm text-muted-foreground">
        Privacy: Raksha never records audio. Only the short summary above is kept, on this device.
      </p>
    </div>
  );
}
