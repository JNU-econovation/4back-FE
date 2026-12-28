import { projects } from "../../../lib/backend";

export function GET() {
  return projects();
}

export async function POST(request) {
  if (
    request.headers.get("content-type")?.split(";")[0].trim() !==
    "application/json"
  ) {
    return Response.json(
      { message: "JSON 형식으로 요청해 주세요." },
      { status: 415 },
    );
  }
  const body = await request.json().catch(() => null);
  if (typeof body?.repoUrl !== "string" || !body.repoUrl.trim()) {
    return Response.json(
      { message: "GitHub 저장소 주소를 입력하세요." },
      { status: 400 },
    );
  }
  return projects({ repoUrl: body.repoUrl.trim() });
}
