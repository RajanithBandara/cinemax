"use client";
import { Button } from "@/components/ui/button";

// --- Interfaces ---
interface Hero7Props {
  heading?: string;
  description?: string;
  button?: {
    text: string;
    url: string;
  };
}

// --- Component: Hero7 ---
const Hero7 = ({
  heading = "A Collection of Components Built With Shadcn & Tailwind",
  description = "Finely crafted components built with React, Tailwind and Shadcn UI. Developers can copy and paste these blocks directly into their project.",
  button = {
    text: "Home Page",
    url: "/",
  },
}: Hero7Props) => {
  return (
    <section className="py-32 h-screen flex items-center justify-center">
      <div className="container text-center mx-auto flex flex-col items-center">
        <div className="mx-auto flex max-w-screen-lg flex-col gap-6">
          <h1 className="text-3xl font-extrabold lg:text-6xl">{heading}</h1>
          <p className="text-balance text-muted-foreground lg:text-lg">
            {description}
          </p>
        </div>
        <Button asChild size="lg" className="mt-10">
          <a href={button.url}>{button.text}</a>
        </Button>
        <div className="mx-auto mt-10 flex w-fit flex-col items-center gap-4 sm:flex-row">
          <span className="mx-4 inline-flex items-center -space-x-4">
          </span>
          <div>
          </div>
        </div>
      </div>
    </section>
  );
};

// --- Main Page Component: Hero7Demo ---
export default function Hero7Demo() {
  const demoData = {
    heading: "A Collection of Components Built With Shadcn & Tailwind",
    description:
      "Finely crafted components built with React, Tailwind and Shadcn UI. Developers can copy and paste these blocks directly into their project.",
    button: {
      text: "Home Page",
      url: "/",
    },
  };

  return <Hero7 {...demoData} />;
}