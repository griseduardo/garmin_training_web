import { render, screen } from "@testing-library/react";
import Home from "@/app/page";

describe("Home page", () => {
  it("renders the home page heading", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { level: 1, name: "To get started, edit the page.tsx file." }),
    ).toBeInTheDocument();
  });
});
