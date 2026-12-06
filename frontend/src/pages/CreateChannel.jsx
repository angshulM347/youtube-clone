import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Avatar from "../components/Avatar.jsx";
import ChannelForm from "../components/ChannelForm.jsx";
import "./Channel.css";

const CreateChannel = () => {
  const { user, channelId, refreshUser } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  // One channel per account: if it already exists, go there.
  useEffect(() => {
    if (channelId) navigate(`/channel/${channelId}`, { replace: true });
  }, [channelId, navigate]);

  const create = async (form) => {
    const { data } = await api.post("/channels", form);
    await refreshUser();
    toast("Channel created");
    navigate(`/channel/${data.channel._id}`, { replace: true });
  };

  return (
    <div className="create-channel">
      <h1>How you&apos;ll appear</h1>
      <p>Create a channel to upload videos, manage them and build an audience.</p>
      <div className="preview">
        <Avatar src={user?.avatar} name={user?.username} size={96} />
      </div>
      <ChannelForm
        initial={{ channelName: user?.username || "" }}
        submitLabel="Create channel"
        onSubmit={create}
        onCancel={() => navigate(-1)}
      />
    </div>
  );
};

export default CreateChannel;
