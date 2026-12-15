import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#151613",
  },
  container: {
    padding: 22,
    paddingBottom: 45,
  },
  center: {
    flex: 1,
    backgroundColor: "#151613",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  loadingText: {
    color: "#F0EFD8",
    marginTop: 12,
  },
  error: {
    color: "#D98272",
    textAlign: "center",
    marginBottom: 16,
  },
  header: {
    marginBottom: 28,
  },
  brand: {
    color: "#83B982",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 3,
    marginBottom: 12,
  },
  heading: {
    color: "#F0EFD8",
    fontSize: 30,
    fontWeight: "800",
  },
  subtitle: {
    color: "#A5A58D",
    fontSize: 14,
    marginTop: 8,
  },
  card: {
    backgroundColor: "#252621",
    borderRadius: 22,
    padding: 22,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#34362D",
  },
  cardLabel: {
    color: "#83B982",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.7,
  },
  month: {
    color: "#A5A58D",
    fontSize: 13,
    marginTop: 9,
  },
  budgetAmount: {
    color: "#F0EFD8",
    fontSize: 36,
    fontWeight: "800",
    marginTop: 17,
  },
  mutedText: {
    color: "#A5A58D",
    fontSize: 13,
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
    marginBottom: 12,
  },
  progressTitle: {
    color: "#F0EFD8",
    fontSize: 14,
    fontWeight: "700",
  },
  progressPercentage: {
    color: "#83B982",
    fontSize: 14,
    fontWeight: "800",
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
    marginTop: 24,
  },
  spendingRight: {
    alignItems: "flex-end",
  },
  amountText: {
    fontSize: 19,
    fontWeight: "800",
    marginTop: 7,
  },
  statusBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#303129",
    padding: 14,
    borderRadius: 12,
    marginTop: 22,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 10,
    marginRight: 10,
  },
  statusText: {
    fontWeight: "700",
    fontSize: 13,
  },
  sectionTitle: {
    color: "#F0EFD8",
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 7,
  },
  inputLabel: {
    color: "#F0EFD8",
    fontWeight: "700",
    fontSize: 13,
    marginTop: 23,
    marginBottom: 10,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1B1C18",
    borderWidth: 1,
    borderColor: "#414239",
    borderRadius: 14,
    paddingHorizontal: 16,
  },
  currency: {
    color: "#83B982",
    fontSize: 20,
    fontWeight: "800",
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: "#F0EFD8",
    paddingVertical: 17,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#83B982",
    padding: 17,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 20,
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonText: {
    color: "#151613",
    fontWeight: "800",
    fontSize: 14,
  },
  footer: {
    color: "#77786D",
    fontSize: 12,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 19,
  },
});
