import React from "react";
import { Link } from "react-router-dom";
import type { UserProfile } from "../../services/api";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";

interface IndividualHeaderProps {
    profile: UserProfile;
}

export const InvidualHeader: React.FC<IndividualHeaderProps> = ({ profile }) => {
    return (
        <header className="individual-profile">
            <div className="individual-profile__avatar-frame">
                <Avatar
                    src={profile.avatar_url || undefined}
                    alt={profile.full_name}
                    size="lg"
                    fallback={profile.full_name ? profile.full_name.slice(0, 2).toUpperCase() : 'RM'}
                />
                <span className="individual-profile__avatar-decoration" aria-hidden="true"></span>
            </div>

            <div className="individual-profile__identity">
                <span className="individual-profile__eyebrow">Bireysel hesap</span>
                <h1 className="individual-profile__name">{profile.full_name}</h1>
                <p className="individual-profile__handle">@{profile.username}</p>
                <p className="individual-profile__bio">
                    {profile.bio || 'ReMarket topluluğunda alım satım yapmaya hazır.'}
                </p>
                <div className="individual-profile__badges">
                    <Badge variant="neutral">Bireysel üye</Badge>
                </div>
            </div>

            <div className="individual-profile__actions">
                <Link className="individual-profile__action individual-profile__action--primary" to="/create">
                    İlan oluştur
                </Link>
                <Link className="individual-profile__action" to="/marketplace">
                    Piyasayı keşfet
                </Link>
            </div>
        </header>
    );
};
