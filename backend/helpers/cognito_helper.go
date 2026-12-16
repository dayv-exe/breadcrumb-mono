package helpers

import (
	"backend/utils"
	"context"
	"fmt"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/service/cognitoidentityprovider"
	"github.com/aws/aws-sdk-go-v2/service/cognitoidentityprovider/types"
)

type cognitoHelper struct {
	Ctx context.Context
}

func NewCognitoHelper(ctx context.Context) *cognitoHelper {
	return &cognitoHelper{
		Ctx: ctx,
	}
}

type CognitoManagedInfo struct {
	Email     string `json:"email"`
	Birthdate string `json:"birthdate"`
}

func (u *cognitoHelper) UserExists(sub string) (bool, error) {
	input := &cognitoidentityprovider.AdminGetUserInput{
		UserPoolId: &utils.GetDependencies().UserPoolId,
		Username:   &sub,
	}

	user, err := utils.GetDependencies().CognitoClient.AdminGetUser(u.Ctx, input)
	if err != nil {
		return false, err
	}

	if user == nil {
		return false, nil
	}

	return user.UserStatus == types.UserStatusTypeConfirmed, nil
}

func (this *cognitoHelper) GetManagedInfo(sub string) (*CognitoManagedInfo, error) {
	// returns user details managed by cognito like email and birthdate

	input := &cognitoidentityprovider.AdminGetUserInput{
		UserPoolId: aws.String(utils.GetDependencies().UserPoolId),
		Username:   aws.String(sub),
	}

	output, err := getManagedInfoCustomFilter(func() (*cognitoidentityprovider.AdminGetUserOutput, error) {
		return utils.GetDependencies().CognitoClient.AdminGetUser(this.Ctx, input)
	})

	if err != nil {
		return nil, err
	}
	return output, nil
}

func getManagedInfoCustomFilter(queryFn func() (*cognitoidentityprovider.AdminGetUserOutput, error)) (*CognitoManagedInfo, error) {
	output, err := queryFn()

	if err != nil {
		return nil, err
	}

	userAttr := map[string]string{}

	for _, attr := range output.UserAttributes {
		userAttr[*attr.Name] = *attr.Value
	}

	return &CognitoManagedInfo{
		Email:     userAttr["email"],
		Birthdate: userAttr["birthdate"],
	}, nil
}

func (c *cognitoHelper) Signout(userId string) error {
	input := &cognitoidentityprovider.AdminUserGlobalSignOutInput{
		UserPoolId: &utils.GetDependencies().UserPoolId,
		Username:   &userId,
	}

	_, err := utils.GetDependencies().CognitoClient.AdminUserGlobalSignOut(c.Ctx, input)
	return err
}

func (c *cognitoHelper) SafeDeleteUnconfirmedAccount(userid string) error {
	// check the users status in cognito
	userInput := cognitoidentityprovider.AdminGetUserInput{
		UserPoolId: &utils.GetDependencies().UserPoolId,
		Username:   &userid,
	}
	cognitoUser, err := utils.GetDependencies().CognitoClient.AdminGetUser(c.Ctx, &userInput)
	if err != nil {
		return fmt.Errorf("Failed to check if account is safe to delete in cognito! ERROR: %v", err)
	}
	if cognitoUser != nil && cognitoUser.UserStatus != types.UserStatusTypeUnconfirmed {
		return fmt.Errorf("Cannot safe delete a confirmed account!")
	}

	return nil
}

func (c *cognitoHelper) DeleteUser() error {
	userid := utils.GetAuthenticatedUserid()
	input := cognitoidentityprovider.AdminDeleteUserInput{
		UserPoolId: &utils.GetDependencies().UserPoolId,
		Username:   &userid,
	}

	_, err := utils.GetDependencies().CognitoClient.AdminDeleteUser(c.Ctx, &input)
	return err
}
