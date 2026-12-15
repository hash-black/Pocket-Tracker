import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#151613",
  },
  listContent: {
    padding: 18,
    paddingBottom: 30,
    maxWidth: 600,
    width: "100%",
    alignSelf: "center",
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },
  smallTitle: {
    color: "#A5A58D",
    fontSize: 10,
    letterSpacing: 3,
    fontWeight: "700",
  },
  heading: {
    color: "#F0EFD8",
    fontSize: 28,
    fontWeight: "700",
    marginTop: 4,
  },
  topIcon: {
    width: 42,
    height: 42,
    borderRadius: 22,
    backgroundColor: "#292A25",
    justifyContent: "center",
    alignItems: "center",
  },
  topIconText: {
    color: "#E6E5C8",
    fontSize: 25,
  },
  summaryCard: {
    backgroundColor: "#252621",
    borderRadius: 30,
    padding: 23,
    marginBottom: 30,
  },
  balanceLabel: {
    color: "#C3C1AA",
    fontSize: 14,
    textAlign: "center",
  },
  balanceAmount: {
    color: "#F1EED7",
    fontSize: 32,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 22,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: "#3A3B34",
    marginBottom: 18,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  summaryItem: {
    flex: 1,
  },
  summaryLabel: {
    color: "#B8B6A2",
    fontSize: 12,
    marginBottom: 6,
  },
  summaryAmount: {
    fontSize: 14,
    fontWeight: "700",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    color: "#F0EFD8",
    fontSize: 20,
    fontWeight: "700",
  },
  transactionCount: {
    color: "#858579",
    fontSize: 12,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  filterBtn: {
    paddingVertical: 9,
    paddingHorizontal: 15,
    borderRadius: 20,
    backgroundColor: "#252621",
    borderWidth: 1,
    borderColor: "#383930",
  },
  filterBtnActive: {
    backgroundColor: "#DAD9B6",
    borderColor: "#DAD9B6",
  },
  filterText: {
    color: "#B8B7A5",
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  filterTextActive: {
    color: "#202119",
  },
  transactionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#292A25",
    gap: 13,
  },
  transactionIcon: {
    width: 48,
    height: 48,
    borderRadius: 25,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1D1E1A",
  },
  transactionIconText: {
    fontSize: 23,
    fontWeight: "600",
  },
  transactionDetails: {
    flex: 1,
  },
  category: {
    color: "#E9E7D4",
    fontSize: 15,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  meta: {
    color: "#858579",
    fontSize: 11,
    marginTop: 5,
  },
  typeLabel: {
    color: "#77786D",
    fontSize: 9,
    letterSpacing: 1,
    marginTop: 5,
  },
  amount: {
    fontSize: 14,
    fontWeight: "700",
  },
  empty: {
    textAlign: "center",
    color: "#858579",
    marginTop: 35,
    fontSize: 14,
  },
  error: {
    color: "#E58B80",
    textAlign: "center",
    padding: 12,
  },
});
