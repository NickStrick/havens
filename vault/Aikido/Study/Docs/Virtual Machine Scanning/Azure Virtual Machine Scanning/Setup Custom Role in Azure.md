---
title: "Setup Custom Role in Azure"
source: https://help.aikido.dev/virtual-machine-scanning/azure/setup-custom-role-in-azure
section: Virtual Machine Scanning
fetched: 2026-11-28
generated: ingest_docs
---
# Setup Custom Role in Azure

This document guides you through creating a new App Registration with client credentials, and a custom RBAC role for Aikido VM scanning.

The credentials will be used by Aikido to make the necessary API requests to scan your Virtual Machines. Access to scan your Virtual Machines will be granted to the App Registration using a custom role.

These permissions are limited to the minimum required for Virtual Machine scanning:

Use the following steps to create

Log into your [**Azure Portal**](https://portal.azure.com/) and navigate to the **Microsoft Entra ID service**.

Click on **Add** and select **App registration**

![Azure Portal: Adding a new app registration under Default Directory Overview.](https://help.aikido.dev/_assets/dcf405f5a2df/ucarecdn-7272798b-6ece-4bc5-9e40-df364a5e7a1f.png)

Give the application a meaningful name, we need this name later.

Leave the **Supported account types** default: **Accounts in this organizational directory only**.

Click on **Register**.

![Registering a new application named "AikidoSecurity" in Microsoft Azure Active Directory.](https://help.aikido.dev/_assets/237b579942c8/ucarecdn-4690d5db-e42d-4d8d-93a0-b978333c1364.png)

You get redirected to the detail page of the newly created application. Here you can find and copy the **Application (client) ID** and the **Directory (tenant) ID**

![Azure portal displaying AikidoSecurity application overview and client ID information.](https://help.aikido.dev/_assets/300598be7fc9/ucarecdn-4ce56e1e-0436-430e-8492-e4e85120a1d3.png)

At the client credentials field, click "Add a certificate or secret"

![Azure portal app registration overview, highlighting "Add a certificate or secret" for client credentials.](https://help.aikido.dev/_assets/d2e9171dc6b6/ucarecdn-5d15f5a3-597a-473f-87d0-733e9859afaa.png)

Click the "New client secret"-button, give a description for the secret and set the expiration date to 2 years (730 days / 24 months)

![Creating a new client secret for application authentication in Azure Portal.](https://help.aikido.dev/_assets/de4c43d646d0/ucarecdn-121cb5f1-e88a-4223-b42d-a4c8333dc37c.png)

Copy the **Secret's Value**

![Azure portal showing an active client secret for application authentication with expiration date.](https://help.aikido.dev/_assets/5beac23b4026/ucarecdn-04e75758-4d58-4f1f-bacd-bac394368b76.png)

You now have all the required values to configure VM scanning in Aikido, once the application setup is complete in Azure Portal. Next, we need to make sure we grant the application access for VM scanning.

Navigate to **Subscriptions**, find the relevant Subscription for your Virtual Machines

Click on **"Access Control (IAM)"**.

![Azure IAM portal for managing role assignments, permissions, and access levels on subscriptions.](https://help.aikido.dev/_assets/1870849a8e88/ucarecdn-1c719e05-4e24-4386-b2dd-8f82e0bbf7a9.png)

Click on the **"Add"** button.

Select **"Add custom role"**

![Azure IAM: Add role assignment, co-administrator, or custom role for subscription access control.](https://help.aikido.dev/_assets/6f46d0031aff/ucarecdn-97a45405-cabc-4575-86d3-b35a8b2aac04.png)

Go to the **"JSON"** tab and open the editor by clicking on **"Edit"**

![Azure portal interface for creating and downloading a custom role JSON definition.](https://help.aikido.dev/_assets/f6880d644059/ucarecdn-fa9c2c19-3293-47ef-8456-1812dd0f03a8.png)

Copy generated JSON config from the Aikido setup screen, paste it into the editor

Click **"Save"**

![Creating a custom Azure IAM role using JSON permissions template.](https://help.aikido.dev/_assets/11d39748ee5a/ucarecdn-bbaca41f-78ff-4e71-80d3-ec6d355db585.png)

At the bottom, click **"Review + assign"**, then **"Create"**

![Azure custom role creation: review of permissions and assignable scopes for AikidoVMScanner.](https://help.aikido.dev/_assets/67af23bd02b7/ucarecdn-de6a89f8-a12b-4afd-a892-c92843c530ff.png)

Now that the custom role is created, we can assign it to the App Registration we created at the start.

Navigate to **Subscriptions**, find the relevant Subscription for your Virtual Machines

Click on **"Access Control (IAM)"**.

![Azure portal IAM: Manage access roles and permissions for subscription resources.](https://help.aikido.dev/_assets/1870849a8e88/ucarecdn-1c719e05-4e24-4386-b2dd-8f82e0bbf7a9.png)

Go to the Role assignments tab & Click on **"Add"**, then **"Add role assignment"**.

![Role assignment menu in Azure portal with options to add or download roles.](https://help.aikido.dev/_assets/c65131f894bb/ucarecdn-4feba3fe-538d-4b7e-b1f7-615bda664244.png)

In the **"Role"** tab, search and select the custom role you created ("Aikido VM Scanner") & Click **"Next"**.

![Assigning the "Aikido VM Scanner" role in Azure for virtual machine access.](https://help.aikido.dev/_assets/0fd7d4369fde/ucarecdn-edc34946-a7a6-449d-a0f1-68ec447af894.png)

Leave the **"Assign access to"** default value.

Click on **"Select Members"**, search for the name of the app registration (e.g. "AikidoSecurity") you created and select it.

Click **"Select"**

Click **"Review + assign"** twice

![Assigning user, group, or application roles in Azure subscription via role assignment interface.](https://help.aikido.dev/_assets/1bd473a348e8/ucarecdn-4ee31542-c6c9-40da-a557-b264660a458d.png)

The App Registration now has the required permissions to scan your Azure Virtual Machines.
