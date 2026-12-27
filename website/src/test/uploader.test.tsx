import { beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Uploader from "../components/Uploader";
import { clearItems, listItems } from "../lib/idb";

beforeEach(async () => {
  await clearItems();
});

describe("Uploader (component + IndexedDB)", () => {
  it("accepts a valid file and lists it after upload", async () => {
    render(<Uploader />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input).not.toBeNull();
    const file = new File(["# My notes"], "my-notes.md", { type: "text/markdown" });
    await userEvent.upload(input, file);
    expect(await screen.findByText(/1 item\(s\) added/)).toBeInTheDocument();
    expect(await screen.findByText("my-notes.md")).toBeInTheDocument();
    const stored = await listItems();
    expect(stored).toHaveLength(1);
    expect(stored[0].mime).toBe("text/markdown");
  });

  it("rejects a disallowed type without persisting it", async () => {
    render(<Uploader />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(["MZ"], "bad.exe", { type: "application/x-msdownload" });
    await userEvent.upload(input, file);
    expect(await screen.findByText(/Rejected files/)).toBeInTheDocument();
    expect(screen.getByText(/Unsupported type/)).toBeInTheDocument();
    expect(await listItems()).toHaveLength(0);
  });

  it("removes a stored item", async () => {
    render(<Uploader />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    await userEvent.upload(input, new File(["x"], "tmp.md", { type: "text/markdown" }));
    await screen.findByText("tmp.md");
    await userEvent.click(screen.getByRole("button", { name: "Remove" }));
    await screen.findByText(/Removed “tmp\.md”/);
    expect(await listItems()).toHaveLength(0);
  });
});
