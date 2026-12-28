// Server-side only. Limit the proxy to the three project operations.
export async function projects({ id, repoUrl } = {}) {
  const origin = process.env.BACKEND_URL || "http://127.0.0.1:8080";
  const path = id ? "/api/projects/" + id : "/api/projects";
  const isPost = repoUrl !== undefined;
  try {
    const url = new URL(path, origin);
    const response = await fetch(url, {
      method: isPost ? "POST" : "GET",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(15000),
      headers: isPost ? { "Content-Type": "application/json" } : {},
      body: isPost ? JSON.stringify({ repoUrl }) : undefined,
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      return Response.json(
        {
          message:
            data?.message ||
            "백엔드 요청에 실패했어요. (HTTP " + response.status + ")",
        },
        { status: response.status },
      );
    }
    const items = id || isPost ? [data] : data;
    if (
      !Array.isArray(items) ||
      !items.every(
        (p) =>
          p?.id != null &&
          typeof p.repoUrl === "string" &&
          /^https:\/\/github\.com\//i.test(p.repoUrl),
      )
    ) {
      return Response.json(
        { message: "Spring Boot에서 받은 프로젝트 응답 형식을 확인하세요." },
        { status: 502 },
      );
    }
    return Response.json(data, {
      status: response.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    const timeout = err.name === "TimeoutError";
    return Response.json(
      {
        message: timeout
          ? "백엔드 응답 시간이 초과됐어요."
          : "Spring Boot에 연결할 수 없어요. 백엔드 실행 상태와 BACKEND_URL을 확인하세요.",
      },
      { status: timeout ? 504 : 502 },
    );
  }
}
