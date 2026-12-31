import { render, screen } from "@testing-library/react";
import Card from "@/components/Card";

describe("Card", () => {
  it("shows the title as a heading and the content", () => {
    render(
      <Card title="Resumo">
        <p>42 km na semana</p>
      </Card>,
    );

    const heading = screen.getByRole("heading", { name: "Resumo" });
    const content = screen.getByText("42 km na semana");

    expect(heading.compareDocumentPosition(content)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("shows only the content when there is no title", () => {
    render(
      <Card>
        <p>42 km na semana</p>
      </Card>,
    );

    expect(screen.getByText("42 km na semana")).toBeInTheDocument();
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });
});
