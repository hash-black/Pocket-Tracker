import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#151613",
  },
  container: {
    padding: 20,
    paddingBottom: 35,
    width: "100%",
    maxWidth: 650,
    alignSelf: "center",
  },
  center: {
    flex: 1,
    backgroundColor: "#151613",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  loadingText: {
    color: "#E9E7D4",
    marginTop: 14,
    fontSize: 14,
  },
  error: {
    color: "#D98272",
    textAlign: "center",
    fontSize: 14,
  },
  retryButton: {
    backgroundColor: "#DAD9B6",
    paddingHorizontal: 25,
    paddingVertical: 13,
    borderRadius: 14,
    marginTop: 20,
  },
  retryButtonText: {
    color: "#202119",
    fontWeight: "700",
  },

  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },
  brand: {
    color: "#A5A58D",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 3,
  },
  greeting: {
    color: "#F0EFD8",
    fontSize: 23,
    fontWeight: "700",
    marginTop: 6,
  },
  profileButton: {
    width: 46,
    height: 46,
    borderRadius: 24,
    backgroundColor: "#292A25",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#414239",
  },
  profileIcon: {
    fontSize: 21,
  },

  // Balance
  balanceCard: {
    backgroundColor: "#252621",
    padding: 23,
    borderRadius: 25,
    marginBottom: 27,
    borderWidth: 1,
    borderColor: "#383930",
  },
  balanceTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  balanceLabel: {
    color: "#B8B6A2",
    fontSize: 13,
  },
  balanceCurrency: {
    color: "#A5A58D",
    fontSize: 10,
  },
  balanceAmount: {
    color: "#F0EFD8",
    fontSize: 32,
    fontWeight: "800",
    marginTop: 10,
    marginBottom: 22,
  },
  balanceDivider: {
    height: 1,
    backgroundColor: "#414239",
    marginBottom: 18,
  },
  balanceStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  balanceStat: {
    flex: 1,
  },
  statLabel: {
    color: "#A5A58D",
    fontSize: 11,
    marginBottom: 7,
  },
  income: {
    color: "#83B982",
    fontWeight: "700",
  },
  expense: {
    color: "#D98272",
    fontWeight: "700",
  },
  saving: {
    color: "#79A9D6",
    fontWeight: "700",
  },

  // Quick Actions
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    color: "#F0EFD8",
    fontSize: 17,
    fontWeight: "700",
  },
  quickActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 13,
  },
  primaryAction: {
    flex: 1.4,
    minHeight: 58,
    borderRadius: 16,
    backgroundColor: "#DAD9B6",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
  },
  primaryActionIcon: {
    color: "#202119",
    fontSize: 24,
    fontWeight: "700",
  },
  primaryActionText: {
    color: "#202119",
    fontSize: 13,
    fontWeight: "700",
  },
  secondaryAction: {
    flex: 1,
    minHeight: 58,
    borderRadius: 16,
    backgroundColor: "#252621",
    borderWidth: 1,
    borderColor: "#414239",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  secondaryActionIcon: {
    color: "#F0EFD8",
    fontSize: 20,
  },
  secondaryActionText: {
    color: "#F0EFD8",
    fontSize: 13,
    fontWeight: "600",
  },

  // General Cards
  card: {
    backgroundColor: "#252621",
    padding: 20,
    borderRadius: 23,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#383930",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    gap: 10,
  },
  mutedLabel: {
    color: "#929284",
    fontSize: 11,
    marginTop: 5,
  },
  monthTag: {
    color: "#C5C3AA",
    backgroundColor: "#34352D",
    fontSize: 10,
    fontWeight: "600",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    overflow: "hidden",
  },
  monthRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
    gap: 8,
  },
  rowLabel: {
    color: "#B8B6A2",
    fontSize: 12,
  },
  cardDivider: {
    height: 1,
    backgroundColor: "#414239",
    marginVertical: 5,
    marginBottom: 17,
  },
  totalLabel: {
    color: "#F0EFD8",
    fontSize: 13,
    fontWeight: "700",
  },
  totalAmount: {
    color: "#F0EFD8",
    fontSize: 15,
    fontWeight: "800",
  },

  // Previous Month
  previousCard: {
    backgroundColor: "#1D1E1A",
    borderRadius: 16,
    padding: 15,
    marginTop: 18,
  },
  previousTitle: {
    color: "#C5C3AA",
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 17,
  },

  // Budget
  statusBadge: {
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
  },
  budgetAmount: {
    color: "#F0EFD8",
    fontSize: 25,
    fontWeight: "800",
    marginTop: 3,
  },
  budgetEmpty: {
    backgroundColor: "#1D1E1A",
    padding: 15,
    borderRadius: 13,
    marginBottom: 17,
  },
  budgetEmptyText: {
    color: "#B8B6A2",
    fontSize: 12,
    lineHeight: 19,
  },
  progressBackground: {
    height: 10,
    backgroundColor: "#414239",
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 18,
    marginBottom: 15,
  },
  progressFill: {
    height: "100%",
    borderRadius: 10,
  },
  budgetRemaining: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#414239",
    paddingTop: 15,
    marginTop: 3,
  },
  remainingAmount: {
    fontSize: 14,
    fontWeight: "800",
  },
  outlineButton: {
    borderWidth: 1,
    borderColor: "#777967",
    paddingVertical: 13,
    borderRadius: 13,
    alignItems: "center",
    marginTop: 20,
  },
  outlineButtonText: {
    color: "#E9E7D4",
    fontSize: 12,
    fontWeight: "700",
  },

  // Categories
  categoryItem: {
    marginTop: 20,
  },
  categoryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 9,
  },
  categoryName: {
    color: "#E9E7D4",
    fontSize: 13,
    fontWeight: "600",
    textTransform: "capitalize",
    flexShrink: 1,
  },
  categoryAmount: {
    color: "#D98272",
    fontSize: 12,
    fontWeight: "700",
  },
  categoryBar: {
    height: 7,
    backgroundColor: "#414239",
    borderRadius: 10,
    overflow: "hidden",
  },
  categoryBarFill: {
    height: "100%",
    backgroundColor: "#D98272",
    borderRadius: 10,
  },
  emptyText: {
    color: "#929284",
    fontSize: 12,
    textAlign: "center",
    paddingVertical: 22,
    lineHeight: 19,
  },

  // Recent Transactions
  seeAll: {
    color: "#83B982",
    fontSize: 12,
    fontWeight: "700",
  },
  recentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: "#414239",
    gap: 12,
  },
  recentDetails: {
    flex: 1,
  },
  recentMeta: {
    color: "#858579",
    fontSize: 10,
    marginTop: 5,
  },
  recentAmount: {
    fontSize: 13,
    fontWeight: "700",
  },

  // Footer
  footer: {
    alignItems: "center",
    paddingVertical: 12,
  },
  footerText: {
    color: "#77786D",
    fontSize: 9,
    letterSpacing: 1,
  },
});
