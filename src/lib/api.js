// The demo is compiled separately. API failures never switch the live app to sample data.
export const demo = process.env.NEXT_PUBLIC_FOURBACK_DEMO === "1";
const root = "/api/projects";

async function request(path, options) {
  let response;
  try {
    response = await fetch(root + path, {
      signal: AbortSignal.timeout(20000),
      ...options,
    });
  } catch {
    throw new Error(
      "프론트엔드 서버에 연결하지 못했어요. 네트워크를 확인하고 다시 시도하세요.",
    );
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(
      data?.message ||
        (response.status === 400
          ? "저장소 주소를 확인해 주세요."
          : "요청에 실패했어요. 백엔드 연결을 확인하고 다시 시도하세요. (HTTP " +
            response.status +
            ")"),
    );
  }
  return data;
}

function demoApi() {
  const items = [
    "EEOS-BE",
    "econo-web",
    "Fourback-API",
    "LostHub",
    "econo-wiki",
    "study-log",
  ].map((name, i) => ({
    id: 6 - i,
    githubRepoId: i === 0 ? 770914624 : 100000 + i,
    repoUrl: "https://github.com/JNU-econovation/" + name + ".git",
    createdAt: new Date(Date.now() - (i * 2 + 1) * 86400000).toISOString(),
  }));
  return {
    list: async () => [...items],
    detail: async (id) => items.find((item) => item.id === id),
    register: async (url) => {
      const match =
        /^https:\/\/github\.com\/JNU-econovation\/([\w.-]+)\/?$/i.exec(url);
      const name = match?.[1].replace(/\.git$/i, "");
      if (!name || [".", ".."].includes(name))
        throw new Error(
          "JNU-econovation 소속 저장소의 HTTPS 주소를 입력해 주세요.",
        );
      const repoUrl = "https://github.com/JNU-econovation/" + name + ".git";
      if (items.some((p) => p.repoUrl.toLowerCase() === repoUrl.toLowerCase()))
        throw new Error("이미 등록된 저장소입니다.");
      const project = {
        id: items.length + 1,
        githubRepoId: 100000 + items.length,
        repoUrl,
        createdAt: new Date().toISOString(),
      };
      items.unshift(project);
      return project;
    },
  };
}

export const api = demo
  ? demoApi()
  : {
      list: async () => {
        const list = await request("");
        if (!Array.isArray(list))
          throw new Error(
            "목록 응답을 확인하세요. GET /api/projects는 배열이어야 해요.",
          );
        return list;
      },
      detail: (id) => request("/" + id),
      register: (repoUrl) =>
        request("", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ repoUrl }),
        }),
    };
