#!/bin/bash

file="client/src/pages/auth-page.tsx"

# Update password field in login form
sed -i '377s/Password/{t('"'"'auth.password'"'"')}/' $file

# Update password field in register form
sed -i '495s/Password/{t('"'"'auth.password'"'"')}/' $file

# Update email field in register form
sed -i '448s/Email/{t('"'"'auth.email'"'"')}/' $file

# Update Full Name field in register form
sed -i '425s/Full Name/{t('"'"'auth.fullname'"'"')}/' $file

# Update Username field in register form
sed -i '472s/Username/{t('"'"'auth.username'"'"')}/' $file

# Update placeholders
sed -i '383s/"••••••••"/{t('"'"'auth.enter_password'"'"')}/' $file
sed -i '501s/"••••••••"/{t('"'"'auth.enter_password'"'"')}/' $file
sed -i '430s/"John Doe"/{t('"'"'auth.enter_fullname'"'"')}/' $file
sed -i '454s/"john@example.com"/{t('"'"'auth.enter_email'"'"')}/' $file
sed -i '477s/"johndoe"/{t('"'"'auth.enter_username'"'"')}/' $file

chmod +x update_translations.sh
./update_translations.sh

echo "Translations updated"
