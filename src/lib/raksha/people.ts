/** The family members a guardian protects. Sample data, saved in localStorage. */
import { emit } from "./alert-sync";

export interface AlertRecipient {
  id: string;
  name: string;
  relation: string;
  enabled: boolean;
}

export interface Person {
  id: string;
  name: string;
  nameHi: string;
  phone: string;
  autoGuard: boolean;
  recipients: AlertRecipient[];
}

const KEY = "raksha.people.v1";

export const DEFAULT_PEOPLE: Person[] = [
  {
    id: "mummy",
    name: "Mummy",
    nameHi: "मम्मी",
    phone: "+91 98110 22345",
    autoGuard: false,
    recipients: [
      { id: "rahul", name: "Rahul", relation: "Beta (aap)", enabled: true },
      { id: "priya", name: "Priya", relation: "Beti", enabled: true },
      { id: "verma", name: "Verma ji", relation: "Padosi", enabled: false },
    ],
  },
  {
    id: "papa",
    name: "Papa",
    nameHi: "पापा",
    phone: "+91 98110 67890",
    autoGuard: true,
    recipients: [
      { id: "rahul", name: "Rahul", relation: "Beta (aap)", enabled: true },
      { id: "priya", name: "Priya", relation: "Beti", enabled: false },
    ],
  },
];

export function loadPeople(): Person[] {
  if (typeof window === "undefined") return DEFAULT_PEOPLE;
  try {
    const raw = window.localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as Person[]) : null;
    return Array.isArray(list) && list.length > 0 ? list : DEFAULT_PEOPLE;
  } catch {
    return DEFAULT_PEOPLE;
  }
}

export function savePeople(people: Person[]): void {
  window.localStorage.setItem(KEY, JSON.stringify(people));
  emit({ type: "people-updated" });
}

export function enabledRecipients(person: Person): AlertRecipient[] {
  return person.recipients.filter((r) => r.enabled);
}
