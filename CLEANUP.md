# One-time repo cleanup (run in your local clone of Citizen_first_Digital_Gateway)

1. Copy `.gitignore` (this folder) to the repo root, and replace `C1DG-2/citizen-gateway/` with the version here.
2. Remove the duplicate old copies and committed junk:
```
git rm -r --cached citizen-gateway            # old duplicate project (contains venv/ and a nested copy)
rm -rf citizen-gateway                        # delete it locally too
git rm --cached Evidence.txt                  # root copy; the project folder has the current one
git rm -r --cached --ignore-unmatch C1DG-2/citizen-gateway/__pycache__ C1DG-2/citizen-gateway/ml/__pycache__ C1DG-2/citizen-gateway/gateway.db C1DG-2/citizen-gateway/ml/intent_model.pkl
```
3. Commit and push:
```
git add -A
git commit -m "Clean repo: single project, .gitignore, priority queue, more intent data, tests"
git push
```
Check first with `git status` and `git ls-files | head -50`. Note: venv/ stays in git *history*; that is harmless but makes the repo larger.
