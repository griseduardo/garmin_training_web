import { render, screen } from "@testing-library/react";
import Dashboard from "@/app/page";

jest.mock("../components/DashboardCharts", () => ({ __esModule: true, default: () => null }));

describe("Home page", () => {
  it("renders the home page heading", () => {
    render(<Dashboard />);

    expect(screen.getByRole("heading", { level: 1, name: "Dashboard" })).toBeInTheDocument();
  });
});
