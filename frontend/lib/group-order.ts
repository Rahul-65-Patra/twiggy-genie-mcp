import { api } from "./api";

export interface GroupParticipant {
  name: string;

  isYou: boolean;

  isHost: boolean;

  contribution: number;
}

export interface GroupItem {
  dishId: string;

  restaurantId: string;

  name: string;

  quantity: number;

  unitPrice: number;

  itemTotal: number;

  addedBy: string;

  isMine: boolean;
}

export interface Group {
  groupId: string;

  title: string;

  city: string;

  status:
    | "OPEN"
    | "READY"
    | "CLOSED";

  budget: number;

  subtotal: number;

  remainingBudget: number;

  isHost: boolean;

  expiresAt: string;

  participants: GroupParticipant[];

  items: GroupItem[];
}

export interface GroupCheckout {
  groupId: string;

  status: "READY";

  items: {
    dishId: string;
    quantity: number;
  }[];

  total: number;

  budget: number;

  requiresConfirmation: boolean;
}

export async function createGroup(
  token: string,
  title: string,
  budget: number
) {
  const result = await api<{
    group: Group;
  }>(
    "/api/groups",
    {
      method: "POST",

      body: JSON.stringify({
        title,
        budget
      })
    },
    token
  );

  return result.group;
}

export async function joinGroup(
  token: string,
  groupId: string
) {
  const result = await api<{
    group: Group;
  }>(
    `/api/groups/${encodeURIComponent(groupId)}/join`,
    {
      method: "POST"
    },
    token
  );

  return result.group;
}

export async function getGroup(
  token: string,
  groupId: string
) {
  const result = await api<{
    group: Group;
  }>(
    `/api/groups/${encodeURIComponent(groupId)}`,
    {},
    token
  );

  return result.group;
}

export async function updateGroupItem(
  token: string,
  groupId: string,
  dishId: string,
  quantity: number
) {
  const result = await api<{
    group: Group;
  }>(
    `/api/groups/${encodeURIComponent(groupId)}/items`,
    {
      method: "PUT",

      body: JSON.stringify({
        dishId,
        quantity
      })
    },
    token
  );

  return result.group;
}

export async function prepareGroup(
  token: string,
  groupId: string
) {
  const result = await api<{
    checkout: GroupCheckout;
  }>(
    `/api/groups/${encodeURIComponent(groupId)}/prepare`,
    {
      method: "POST"
    },
    token
  );

  return result.checkout;
}

export async function closeGroup(
  token: string,
  groupId: string
) {
  const result = await api<{
    group: Group;
  }>(
    `/api/groups/${encodeURIComponent(groupId)}/close`,
    {
      method: "POST"
    },
    token
  );

  return result.group;
}