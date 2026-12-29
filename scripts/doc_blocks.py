"""Read the repository's fenced Markdown examples without executing them."""
import re

FENCE = re.compile(r"^\s*(`{3,}|~{3,})(.*)$")


def blocks(lines):
    """Yield opening line, ending line, language and body, using 1-based lines."""
    marker = None
    for i, line in enumerate(lines, 1):
        if marker:
            stripped = line.strip()
            if len(stripped) >= len(marker) and not stripped.strip(marker[0]):
                yield start, i, lang, "\n".join(lines[start:i-1])
                marker = None
        else:
            match = FENCE.match(line)
            if match:
                start = i
                marker = match[1]
                info = match[2].split(maxsplit=1)
                lang = info[0] if info else ""
    if marker:
        raise ValueError(f"unclosed fence at line {start}")
