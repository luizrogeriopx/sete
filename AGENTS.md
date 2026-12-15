<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Store all homepage presentation content in the versioned `landing_home` app setting; read legacy landing settings only until first save to preserve existing content.
- Use the same homepage renderer for the public page and administrative preview so the preview cannot drift from the website.
- Reuse the existing public course-image bucket for administrator-uploaded site images; existing staff storage policies govern writes.

- Keep enrollment management shared between Secretaria and Super Admin in `src/components/enrollments/enrollment-management.tsx` so registration and payment behavior stay consistent.
- New-student creation from enrollment uses an authenticated, role-checked account-creation server function with temporary credentials and forced first-login password change; keep account creation separate from enrollment confirmation to reuse the existing payment flow.
- Super Admin enrollment uses the shared immediate-access option so new enrollments cannot start pending; Secretaria keeps its status choices.
