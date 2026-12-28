import { projects } from "../../../../lib/backend";

export async function GET(request, { params }) {
  const { id } = await params;
  if (!/^[1-9][0-9]*$/.test(id)) {
    return Response.json(
      { message: "프로젝트 ID를 확인하세요." },
      { status: 400 },
    );
  }
  return projects({ id });
}
