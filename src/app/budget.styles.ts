import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#151613",
  },
  container: {
    padding: 20,
    paddingTop: 28,
    paddingBottom: 45,
    maxWidth: 600,
    width: "100%",
    alignSelf: "center",
  },
  center: {
    flex: 1,
    backgroundColor: "#151613",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    gap: 12,
  },
  loadingText: {
    color: "#E9E7D4",
  },

  periodSelector: {
    flexDirection: "row",
    backgroundColor: "#252621",
    borderRadius: 15,
    padding: 5,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#33342D",
    gap: 5,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
  },
  activePeriodButton: {
    backgroundColor: "#83B982",
  },
  periodButtonText: {
    color: "#A5A58D",
    fontSize: 13,
    fontWeight: "700",
  },
  activePeriodButtonText: {
    color: "#151613",
  },
  error: {
    color: "#D98272",
    textAlign: "center",
  },
  header: {
    marginBottom: 25,
  },
  brand: {
    color: "#A5A58D",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 3,
  },
  heading: {
    color: "#F0EFD8",
    fontSize: 26,
    fontWeight: "700",
    marginTop: 7,
  },
  subtitle: {
    color: "#858579",
    fontSize: 13,
    marginTop: 7,
  },
  card: {
    backgroundColor: "#252621",
    borderRadius: 24,
    padding: 22,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#33342D",
  },
  cardLabel: {
    color: "#A5A58D",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
  },
  month: {
    color: "#858579",
    fontSize: 13,
    marginTop: 8,
  },
  budgetAmount: {
    color: "#F1EED7",
    fontSize: 34,
    fontWeight: "700",
    marginTop: 13,
  },
  mutedText: {
    color: "#858579",
    fontSize: 12,
    marginTop: 5,
  },
  divider: {
    height: 1,
    backgroundColor: "#3A3B34",
    marginVertical: 22,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  progressTitle: {
    color: "#E9E7D4",
    fontSize: 13,
    fontWeight: "600",
  },
  progressPercentage: {
    color: "#E9E7D4",
    fontSize: 13,
    fontWeight: "700",
  },
  progressBackground: {
    height: 11,
    backgroundColor: "#414239",
    borderRadius: 20,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 20,
  },
  spendingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 22,
  },
  spendingRight: {
    alignItems: "flex-end",
  },
  amountText: {
    fontSize: 17,
    fontWeight: "700",
    marginTop: 5,
  },
  statusBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1D1E1A",
    padding: 13,
    borderRadius: 12,
    marginTop: 22,
    gap: 9,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 5,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  sectionTitle: {
    color: "#F0EFD8",
    fontSize: 19,
    fontWeight: "700",
  },
  inputLabel: {
    color: "#E9E7D4",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 23,
    marginBottom: 10,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1D1E1A",
    borderWidth: 1,
    borderColor: "#414239",
    borderRadius: 13,
    paddingHorizontal: 15,
  },
  currency: {
    color: "#E6E5C8",
    fontSize: 21,
    fontWeight: "700",
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 15,
    color: "#F0EFD8",
    fontSize: 16,
  },
  button: {
    backgroundColor: "#DAD9B6",
    padding: 16,
    alignItems: "center",
    borderRadius: 13,
    marginTop: 20,
  },
  buttonText: {
    color: "#202119",
    fontSize: 13,
    fontWeight: "800",
  },
  disabledButton: {
    opacity: 0.5,
  },
  footer: {
    color: "#77786D",
    fontSize: 11,
    textAlign: "center",
    marginTop: 5,
  },
});
