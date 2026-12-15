const stack = ["TypeScript", "React", "Vite", "React Router", "Tailwind CSS", "Zustand"];

export function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">关于</h1>
        <p className="text-sm leading-7 text-muted-foreground">
          这里写一段个人简介：你在学什么、这个博客用来记录什么。
        </p>
      </header>
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">技术栈</h2>
        <ul className="flex flex-wrap gap-2">
          {stack.map((item) => (
            <li key={item} className="rounded-full border px-3 py-1 text-sm">
              {item}
            </li>
          ))}
        </ul>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold">联系</h2>
        <p className="text-sm text-muted-foreground">
          邮箱：you@example.com
        </p>
        <p className="text-sm">
          <a className="underline" href="https://github.com/your-name">
            GitHub
          </a>
        </p>
      </section>
    </div>
  );
}
