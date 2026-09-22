import sys, os
sys.path.insert(0, "/home/ubuntu/.hermes/hermes-agent")
os.environ.setdefault("HERMES_HOME", "/home/ubuntu/.hermes/profiles/yubai")
import agent.prompt_builder as pb

names = [
    "TASK_COMPLETION_GUIDANCE", "PARALLEL_TOOL_CALL_GUIDANCE", "TOOL_USE_ENFORCEMENT_GUIDANCE",
    "STEER_CHANNEL_NOTE", "DEFAULT_AGENT_IDENTITY", "HERMES_AGENT_PREAMBLE",
]
for n in names:
    v = getattr(pb, n, None)
    if isinstance(v, str):
        print(f"{n:34} {len(v):>7,} chars")
    else:
        print(f"{n:34} <{type(v).__name__}>")

try:
    print("execution_guidance_text()        ", f"{len(pb.execution_guidance_text()):,} chars")
except Exception as e:
    print("execution_guidance_text err", e)

# any other module-level big guidance strings
big = sorted(((len(v), k) for k, v in vars(pb).items() if isinstance(v, str) and len(v) > 300), reverse=True)
print("\n=== all module-level strings >300 chars ===")
for ln, k in big[:25]:
    print(f"  {ln:>7,}  {k}")
