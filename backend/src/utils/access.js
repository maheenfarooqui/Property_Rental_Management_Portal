// One place for "which properties does this user look after?"

// Filter for listing queries. Admin gets everything.
export const managedPropertyFilter = (user) => {
  if (user.role === "admin") return {};
  if (user.role === "owner") return { owner: user._id };
  if (user.role === "agent") return { assignedAgent: user._id };
  throw new Error(`Role "${user.role}" does not manage properties`);
};

// True for the owner of the listing or its assigned agent
export const managesProperty = (property, user) =>
  (user?.role === "owner" && property.owner.equals(user._id)) ||
  (user?.role === "agent" && Boolean(property.assignedAgent?.equals(user._id)));

export const isOpenForTenants = (property) =>
  property.status === "Approved" && property.availability === "Available";
