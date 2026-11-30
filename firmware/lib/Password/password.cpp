#include <Preferences.h>
#include "password.h"

String correctPassword = "1234";
String inputPassword = "";

void Password_Init() {
    Preferences prefs;
    if (prefs.begin("door-lock", true)) {
        correctPassword = prefs.getString("pin", "1234");
        prefs.end();
    }
}
bool Password_Set(String value) {
    if (value.length() != 4) return false;
    for (unsigned int i=0; i<4; ++i) if (value[i]<'0' || value[i]>'9') return false;
    Preferences prefs;
    if (!prefs.begin("door-lock", false)) return false;
    bool saved = prefs.putString("pin", value) > 0;
    prefs.end();
    if (saved) { correctPassword=value; inputPassword=""; }
    return saved;
}
bool Password_Check(String input)
{
    return (input == correctPassword);
}


String Password_Get()
{
    return correctPassword;
}

void enterPassword(char key)
{
    if (key)
    {
        Buzzer_Beep(100);
        LCD_ShowEnterPassword();
        // XÃ³a kÃ½ tá»±
        if (key == '*')
        {
            if (inputPassword.length() > 0)
            {
                inputPassword.remove(inputPassword.length() - 1);
                LCD_Print(0, 1, "                ");
                LCD_Print(0, 1, inputPassword);
            }
        }
        // Nháº­p sá»‘
        else if (key >= '0' && key <= '9')
        {
            inputPassword += key;
            LCD_Print(0, 1, "                ");
            LCD_Print(0, 1, inputPassword);
            if (inputPassword.length() >= 4)
            {
                if (Password_Check(inputPassword))
                {
                    LCD_ShowUnlocked();
                    openDoor();
                    Buzzer_OpenDoor();
                    delay(1000);
                    closeDoor();
                }
                else
                {
                    LCD_ShowWrongPassword();
                    Buzzer_WrongPassword();
                    delay(500);
                }
                // Reset password
                inputPassword = "";
                LCD_Clear();
                LCD_ShowWelcome();
            }
        }
    }
}
