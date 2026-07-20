import { AppHeader } from '../../widgets/AppHeader';

import { PROFILE_FORM_MIN_HEIGHT } from './profile-form.constants';
import {
  FormCardSkeleton,
  HeaderCardSkeleton,
  ProfileContainer,
  SubtitleSkeleton,
  TitleSkeleton,
} from './styled';

export default function ProfileLoading() {
  return (
    <>
      <AppHeader />
      <ProfileContainer maxWidth="md">
        <TitleSkeleton variant="text" width={220} height={48} />
        <SubtitleSkeleton variant="text" width="60%" height={26} />
        <HeaderCardSkeleton variant="rounded" height={190} />
        <FormCardSkeleton variant="rounded" height={PROFILE_FORM_MIN_HEIGHT} />
      </ProfileContainer>
    </>
  );
}
