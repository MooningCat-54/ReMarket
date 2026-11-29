import React from "react";
import { Link } from "react-router-dom";
import type { UserProfile } from "../../services/api";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";


interface InstitutionalProfile{
    profile: UserProfile
}

export const InstitutionalProfile: React.FC<InstitutionalProfile> = ({profile}) => {
    return(
        <section className="institutional-profile">
            <div className="institutional-profile__banner">
                {profile.banner_url ? (
                    <img
                        className="institutional-profile__banner-image"
                        src={profile.banner_url}
                        alt=""
                    />
                ) : null}
            </div>

            <header className="institutional-profile__header">
                <div className="institutional-profile__identity">
                    <div className="institutional-profile__avatar-wrapper">
                        <Avatar
                            src={profile.avatar_url || undefined}
                            alt={profile.full_name}
                            size="lg"
                            fallback={profile.full_name ? profile.full_name.slice(0, 2).toUpperCase() : 'UNKNOWN'}
                        />
                    </div>

                    <div className="institutional-profile__text">
                        <h1 className="institutional-profile__name">
                            {profile.full_name}
                            <Badge variant="info">Kurumsal Mağaza</Badge>
                        </h1>
                        <p className="institutional-profile__handle">
                            @{profile.username} · {profile.bio || 'ReMarket Kullanıcısı'}
                        </p>

                        <div className="institutional-profile__badges">
                            <Badge variant="info">Mağaza profili</Badge>
                        </div>
                    </div>
                </div>

                <div className="institutional-profile__actions">
                    {Number(localStorage.getItem('user_id')) === profile.id ? (
                        <Link className="institutional-profile__manage-link" to="/store-management">
                            Mağazayı yönet <span aria-hidden="true">→</span>
                        </Link>
                    ) : (
                        <Link
                            className="institutional-profile__message-link btn-outline"
                            to={`/messages?recipient=${profile.id}`}
                        >
                            Mesaj Gönder
                        </Link>
                    )}
                </div>
            </header>
        </section>
    );
} 