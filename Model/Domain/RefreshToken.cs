
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

public class RefreshToken {

    public RefreshToken() {
    }

    public Guid Id;

    public string Token;

    public DateTime ExpiresAt;

    public DateTime? RevokedAt;

    public Guid UserId;

}