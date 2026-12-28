"use client";

import { useState, useEffect, useRef } from "react";
import {
  Layers,
  BookOpen,
  Plus,
  ChevronRight,
  LayoutGrid,
  List,
  Search,
  GitBranch,
  X,
  Clock3,
  ArrowRight,
  Check,
  LoaderCircle,
  Box,
  Terminal,
  ExternalLink,
} from "lucide-react";
import { siGithub } from "simple-icons";
import { api, demo } from "../lib/api";
import { Pixel } from "./Pixel";

function Git() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
      <path d={siGithub.path} />
    </svg>
  );
}
const name = (p) =>
  p.repoUrl
    .split("/")
    .pop()
    .replace(/\.git$/i, "");
const initial = { cpu: "0.5", ram: "512", port: 8080 };
const steps = [
  "변경 감지",
  "자동 테스트",
  "이미지 빌드",
  "K3s 배포",
  "배포 완료",
];
const logs = [
  "main push detected",
  "Running tests…",
  "Railpack → GHCR · building image…",
  "K3s · updating Deployment / Service / Ingress…",
  "Pod ready · HTTP 200",
];
const label = (i) =>
  i === undefined
    ? "등록됨"
    : i === -1
      ? "배포 실패"
      : i === 0
        ? "푸시 대기"
        : i === 4
          ? "운영 중"
          : steps[i];
function Status({ i }) {
  return (
    <span className={"status s" + i}>
      <i />
      {label(i)}
    </span>
  );
}
function Modal({ close, children }) {
  const ref = useRef();
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      aria-label="프로젝트 관리"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <button className="close" aria-label="닫기" onClick={close}>
          <X size={20} />
        </button>
        {children}
      </section>
    </dialog>
  );
}
export default function Dashboard() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const width = window.matchMedia("(max-width: 979px)");
    const update = () => setNarrow(width.matches);
    update();
    width.addEventListener("change", update);
    return () => width.removeEventListener("change", update);
  }, []);
  const [rows, setRows] = useState([]),
    [url, setUrl] = useState(""),
    [filter, setFilter] = useState(""),
    [list, setList] = useState(false);
  const [screen, show] = useState(""),
    [error, fail] = useState(""),
    [problem, setProblem] = useState(""),
    [busy, wait] = useState(false);
  const [form, edit] = useState(initial),
    [active, select] = useState(null),
    [loading, load] = useState(true);
  const [runs, setRuns] = useState(
    demo ? { 6: 4, 5: 4, 4: 0, 3: -1, 2: 4, 1: 0 } : {},
  );
  const [settings, save] = useState({});
  const current = rows.find((p) => p.id === active),
    phase = runs[active];
  const latestRequest = useRef(0);
  async function refresh() {
    const requestId = ++latestRequest.current;
    load(true);
    setProblem("");
    try {
      const list = await api.list();
      if (requestId === latestRequest.current) setRows(list);
    } catch (e) {
      if (requestId === latestRequest.current) setProblem(e.message);
    } finally {
      if (requestId === latestRequest.current) load(false);
    }
  }
  useEffect(() => {
    refresh();
  }, []);
  useEffect(() => {
    if (!demo) return;
    const timer = setInterval(
      () =>
        setRuns((prev) => {
          const next = { ...prev };
          for (const id in prev) if (prev[id] > 0 && prev[id] < 4) next[id]++;
          return next;
        }),
      1800,
    );
    return () => clearInterval(timer);
  }, []);
  const visible = rows
    .filter((p) => name(p).toLowerCase().includes(filter.trim().toLowerCase()))
    .sort((a, b) => b.id - a.id);
  function start(e) {
    e.preventDefault();
    const match =
      /^https:\/\/github\.com\/JNU-econovation\/([\w.-]+)\/?$/i.exec(
        url.trim(),
      );
    if (!match || ["", ".", ".."].includes(match[1].replace(/\.git$/i, "")))
      return fail(
        "JNU-econovation 저장소의 GitHub HTTPS 주소를 입력해 주세요.",
      );
    fail("");
    edit(initial);
    show("create");
  }
  async function create(e) {
    e.preventDefault();
    if (demo && over) return;
    wait(true);
    fail("");
    try {
      const p = await api.register(url.trim());
      setRows((old) => [p, ...old.filter((x) => x.id !== p.id)]);
      if (demo) {
        save((old) => ({ ...old, [p.id]: form }));
        setRuns((old) => ({ ...old, [p.id]: 0 }));
      }
      setUrl("");
      setFilter("");
      select(p.id);
      show("detail");
      if (problem || loading) refresh();
    } catch (e) {
      fail(e.message);
    } finally {
      wait(false);
    }
  }
  async function detail(id) {
    select(id);
    show("detail");
    fail("");
    wait(true);
    try {
      const data = await api.detail(id);
      setRows((old) => old.map((p) => (p.id === id ? data : p)));
    } catch (e) {
      fail(e.message);
    } finally {
      wait(false);
    }
  }
  const free = Object.values(settings).reduce(
    (left, item) => ({
      cpu: left.cpu - Number(item.cpu),
      ram: left.ram - Number(item.ram),
    }),
    { cpu: 2, ram: 2048 },
  );
  const over = Number(form.cpu) > free.cpu || Number(form.ram) > free.ram;
  const config = settings[active] || initial;
  const run = () => setRuns((old) => ({ ...old, [active]: 1 }));
  const close = () => {
    if (!busy) {
      show("");
      fail("");
    }
  };
  return (
    <>
      <header>
        <div className="wrap bar">
          <div className="brand">
            <Layers size={31} strokeWidth={2.7} />
            4BACK
          </div>
          <span className="slash">/</span>
          <span className="org">ECONOVATION</span>
          <div className="grow" />
          {demo && <span className="demo">데모 모드</span>}
          <button
            className="guide"
            onClick={() => {
              fail("");
              show("guide");
            }}
          >
            <BookOpen size={18} />
            사용 가이드
          </button>
          <a
            className="github"
            href="https://github.com/JNU-econovation"
            target="_blank"
            rel="noreferrer"
            aria-label="에코노베이션 GitHub"
          >
            <Git />
          </a>
        </div>
      </header>
      <main className="wrap">
        <div className="hero">
          <h1>새 프로젝트 시작하기</h1>
          <p>에코노베이션 GitHub 저장소를 연결해 프로젝트를 등록하세요.</p>
          <form onSubmit={start} className="connect">
            <label>
              <Git />
              <input
                aria-label="GitHub 저장소 URL"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  fail("");
                }}
                placeholder={
                  narrow
                    ? "GitHub 저장소 URL"
                    : "https://github.com/JNU-econovation/repository"
                }
                required
              />
            </label>
            <button className="primary">
              {demo ? "다음 단계" : "등록하기"} <ArrowRight size={18} />
            </button>
          </form>
          {!screen && error && <div role="alert">{error}</div>}
        </div>
        <div className="tools">
          <h2>
            프로젝트 <b>{visible.length}</b>
          </h2>
          <div className="grow" />
          <label className="search">
            <Search size={17} />
            <input
              aria-label="프로젝트 검색"
              placeholder="프로젝트 검색"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </label>
          <div className="toggle">
            {[LayoutGrid, List].map((Icon, i) => (
              <button
                key={i}
                aria-pressed={list === !!i}
                aria-label={i ? "목록 보기" : "카드 보기"}
                onClick={() => setList(!!i)}
              >
                <Icon size={17} />
              </button>
            ))}
          </div>
        </div>
        {loading || problem || !visible.length ? (
          <div className="empty">
            <Box />
            {loading
              ? "프로젝트를 불러오는 중…"
              : problem ||
                (filter
                  ? "검색 결과가 없어요."
                  : "첫 프로젝트의 GitHub 주소를 위에 입력하세요.")}
            {problem && <button onClick={refresh}>다시 시도</button>}
          </div>
        ) : (
          <div className={list ? "grid list" : "grid"}>
            {visible.map((p) => (
              <button className="card" key={p.id} onClick={() => detail(p.id)}>
                <div className="row">
                  <Pixel id={p.id} />
                  <strong>{name(p)}</strong>
                  <Status i={runs[p.id]} />
                </div>
                <div className="repo">
                  <Git />
                  <span>JNU-econovation/{name(p)}</span>
                </div>
                <div className="foot">
                  {demo ? (
                    <>
                      <GitBranch size={15} />
                      main<span className="dot">·</span>
                    </>
                  ) : null}
                  <Clock3 size={14} />
                  {p.createdAt?.slice(0, 10).replaceAll("-", ".")} 등록
                  <div className="grow" />
                  <ChevronRight size={17} />
                </div>
              </button>
            ))}
          </div>
        )}
      </main>
      {screen && (
        <Modal close={close}>
          {screen === "guide" ? (
            <>
              <h2>사용 가이드</h2>
              <h3>1. 저장소 연결</h3>
              <p>
                JNU-econovation 저장소에서 Code → HTTPS 주소를 복사하세요. 끝에
                .git이 있어도 돼요.
              </p>
              <h3>2. 프로젝트 등록</h3>
              <p>
                {demo
                  ? "CPU와 메모리를 선택하고 앱이 실제로 수신하는 포트를 입력하세요. 예시 데이터와 변경 사항은 새로고침할 때 초기화됩니다."
                  : "서버에서 조직 ID와 중복 여부를 확인한 뒤 저장소를 등록합니다. 현재는 자원 할당과 배포가 연결되지 않았습니다."}
              </p>
              <h3>3. 배포 확인</h3>
              <p>
                {demo
                  ? "카드를 열고 main push 시뮬레이션을 눌러 테스트부터 배포까지 확인하세요. GitHub와 K3s에는 변경이 발생하지 않습니다."
                  : "프로젝트 카드를 누르면 저장된 URL과 ID를 확인할 수 있어요."}
              </p>
            </>
          ) : screen === "create" ? (
            <form onSubmit={create}>
              <h2>{demo ? "애플리케이션 설정" : "저장소 등록"}</h2>
              <p className="break">{url}</p>
              {demo ? (
                <>
                  <p>
                    예약 가능 · {free.cpu} CPU / {free.ram} MiB (예시)
                  </p>
                  <div className="fields">
                    {["cpu", "ram"].map((k) => (
                      <label key={k}>
                        {k === "cpu" ? "CPU (코어)" : "메모리 (MiB)"}
                        <select
                          value={form[k]}
                          onChange={(e) =>
                            edit({ ...form, [k]: e.target.value })
                          }
                        >
                          {(k === "cpu"
                            ? [0.25, 0.5, 1]
                            : [256, 512, 1024]
                          ).map((v) => (
                            <option key={v}>{v}</option>
                          ))}
                        </select>
                      </label>
                    ))}
                    <label>
                      실행 포트
                      <input
                        type="number"
                        required
                        min="1"
                        max="65535"
                        value={form.port}
                        onChange={(e) =>
                          edit({ ...form, port: e.target.value })
                        }
                      />
                    </label>
                  </div>
                  {over && (
                    <div role="alert">
                      남은 자원보다 요청량이 많아요. 사양을 낮춰 주세요.
                    </div>
                  )}
                  <p>main 브랜치 · Railpack 자동 빌드</p>
                  <small>
                    데모용 사양입니다. 실제 자원을 예약하거나 GitHub에 접근하지
                    않습니다.
                  </small>
                </>
              ) : (
                <p>GitHub에서 소유 조직을 확인하고 DB에 저장합니다.</p>
              )}
              <button
                className="primary wide"
                disabled={busy || (demo && over)}
              >
                {busy
                  ? "확인 중…"
                  : demo
                    ? "애플리케이션 생성"
                    : "프로젝트 등록"}
                <Plus size={18} />
              </button>
            </form>
          ) : (
            current && (
              <>
                <h2 className="break">{name(current)}</h2>
                <Status i={phase} />
                <p className="break">
                  {demo ? (
                    current.repoUrl
                  ) : (
                    <a
                      href={current.repoUrl.replace(/\.git$/, "")}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {current.repoUrl} <ExternalLink size={15} />
                    </a>
                  )}
                </p>
                <small>
                  프로젝트 #{active} · GitHub ID {current.githubRepoId}
                </small>
                {demo ? (
                  <>
                    <p>
                      {config.cpu} CPU · {config.ram} MiB · 포트 {config.port}
                    </p>
                    <h3>배포 현황 · main</h3>
                    {steps.map((step, i) => (
                      <div
                        className={
                          "step " +
                          (phase === 4 || i < phase || (phase === -1 && i === 0)
                            ? "ok"
                            : "")
                        }
                        key={i}
                      >
                        {phase === 4 ||
                        i < phase ||
                        (phase === -1 && i === 0) ? (
                          <Check size={16} />
                        ) : phase === i && i > 0 ? (
                          <LoaderCircle size={16} />
                        ) : (
                          <span>○</span>
                        )}
                        {phase === -1 && i === 1 ? "자동 테스트 실패" : step}
                      </div>
                    ))}
                    <h3>
                      <Terminal size={17} /> 배포 로그 · 데모
                    </h3>
                    <pre>
                      {phase === -1
                        ? "main push detected\nTest failed · exit code 1"
                        : phase === 0
                          ? "main 브랜치의 push를 기다리고 있어요."
                          : logs.slice(0, phase + 1).join("\n")}
                    </pre>
                    {phase === 4 && (
                      <p className="break">
                        예시 URL · https://
                        {name(current)
                          .toLowerCase()
                          .replace(/[^a-z0-9-]/g, "-")}
                        .econo.example
                      </p>
                    )}
                    <button
                      className="primary wide"
                      onClick={run}
                      disabled={phase > 0 && phase < 4}
                    >
                      {phase > 0 && phase < 4
                        ? "배포 중…"
                        : "main push 시뮬레이션"}
                    </button>
                  </>
                ) : (
                  <p>
                    {busy
                      ? "상세 조회 중…"
                      : "저장소 등록 정보입니다. 배포 API는 아직 연결되지 않았어요."}
                  </p>
                )}
              </>
            )
          )}
          {error && <div role="alert">{error}</div>}
        </Modal>
      )}
    </>
  );
}
