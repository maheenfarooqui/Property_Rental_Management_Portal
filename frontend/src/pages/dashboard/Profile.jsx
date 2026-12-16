import { useState } from "react";
import Avatar from "../../components/Avatar.jsx";
import Button from "../../components/ui/Button.jsx";
import Field from "../../components/ui/Field.jsx";
import Page from "../../components/ui/Page.jsx";
import useAction from "../../hooks/useAction.js";
import api, { getErrorMessage } from "../../api/client.js";
import { uploadImage } from "../../api/upload.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { capitalize } from "../../lib/format.js";

export default function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const { busy, run } = useAction();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || "" });
  const [uploading, setUploading] = useState(false);

  const save = async (changes) => {
    const { data } = await api.put(`/users/${user._id}`, changes);
    setUser(data.user);
  };

  const changePicture = async (event) => {
    const [file] = event.target.files;
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const { fileId } = await uploadImage(file);
      await save({ profileImageFileId: fileId });
      toast.success("Picture updated");
    } catch (error) {
      toast.error(error.isAxiosError ? getErrorMessage(error) : error.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Page title="Profile">
      <div className="grid gap-10 border-t border-line pt-8 md:grid-cols-[12rem_1fr]">
        <div>
          <Avatar user={user} size={160} />
          <label className="mt-4 inline-block cursor-pointer font-semibold text-teal underline underline-offset-4 has-focus-visible:outline-2">
            {uploading ? "Uploading" : "Change picture"}
            <input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={changePicture} className="sr-only" />
          </label>
          {user.profileImageUrl && (
            <button
              type="button"
              disabled={busy}
              onClick={() => run(() => save({ profileImageFileId: "" }), "Picture removed")}
              className="mt-2 block text-rust underline underline-offset-4"
            >
              Remove picture
            </button>
          )}
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            run(() => save(form), "Profile saved");
          }}
          className="max-w-md space-y-5"
        >
          <Field label="Full name" required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Field label="Phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Field label="Email" value={user.email} disabled hint="Only an admin can change this" />
          <Field label="Account type" value={capitalize(user.role)} disabled />
          <Button type="submit" busy={busy}>
            Save profile
          </Button>
        </form>
      </div>
    </Page>
  );
}
