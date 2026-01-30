
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

public class JwtSettings {

    public JwtSettings() {
    }

    public string Issuer;

    public string Audience;

    public string SecretKey;

    public int AccessTokenExpiryMinutes;

    public int RefreshTokenExpiryDays;

}