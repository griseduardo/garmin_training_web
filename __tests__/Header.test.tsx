import { render, screen, within } from "@testing-library/react";
import { usePathname } from "next/navigation";
import Header from "@/components/Header";

jest.mock("next/navigation", () => ({ usePathname: jest.fn() }));

const renderHeaderAt = (pathname: string) => {
  jest.mocked(usePathname).mockReturnValue(pathname);
  render(<Header />);
};

describe("Header", () => {
  it("links the app name to the home page", () => {
    renderHeaderAt("/");

    expect(screen.getByRole("link", { name: "Garmin Training" })).toHaveAttribute("href", "/");
  });

  it("offers Início as the only navigation link", () => {
    renderHeaderAt("/");

    const links = within(screen.getByRole("navigation")).getAllByRole("link");

    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAccessibleName("Início");
    expect(links[0]).toHaveAttribute("href", "/");
  });

  it.each([
    { pathname: "/", current: "page" },
    { pathname: "/components/preview", current: null },
  ])("marks the Início link as current only on the home page: $pathname", ({ pathname, current }) => {
    renderHeaderAt(pathname);

    expect(screen.getByRole("link", { name: "Início" }).getAttribute("aria-current")).toBe(current);
  });
});
