import { render, screen } from "@testing-library/react";
import Footer from "@/components/Footer";

describe("Footer", () => {
  it("shows the app name in the footer", () => {
    render(<Footer />);

    expect(screen.getByRole("contentinfo")).toHaveTextContent(/^Garmin Training$/);
  });
});
